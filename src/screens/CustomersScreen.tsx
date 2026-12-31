import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../utils/AuthContext';
import { getCustomers } from '../services/supabaseData';
import { Customer } from '../types';

export default function CustomersScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { shopId } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCustomers = useCallback(async (refresh = false) => {
    if (!shopId) {
      setLoading(false);
      return;
    }
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      setCustomers(await getCustomers(shopId));
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('customers.loadFailed', {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [shopId, t]);

  useFocusEffect(useCallback(() => {
    void fetchCustomers();
  }, [fetchCustomers]));

  const renderCustomer = ({ item }: { item: Customer }) => (
    <TouchableOpacity style={styles.customerCard}>
      <Text style={styles.name}>{item.name}</Text>
      <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.mobile}`)}>
        <Text style={styles.mobile}>{item.mobile}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text numberOfLines={2} style={styles.title}>
          {t('customers.title')}
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/customer/add')}
        >
          <Text style={styles.addButtonText}>+ {t('customers.add')}</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={customers}
        renderItem={renderCustomer}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchCustomers(true)}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  addButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  list: {
    padding: 16,
  },
  customerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  mobile: {
    fontSize: 16,
    color: '#3b82f6',
  },
});
