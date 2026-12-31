import React, { useCallback, useState, useEffect } from 'react';
import {
  Alert,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { getOrders } from '../services/supabaseData';
import { Order } from '../types';
import { useAuth } from '../utils/AuthContext';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export default function DashboardScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { shopId } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async (refresh = false) => {
    if (!shopId) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (refresh) {
      setRefreshing(true);
    }
    try {
      setOrders(await getOrders(shopId));
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('dashboard.loadFailed', {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [shopId, t]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    void fetchOrders(true);
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() =>
        router.push({
          pathname: '/order/[id]',
          params: { id: item.id.toString() },
        })
      }
    >
      <View style={styles.cardHeader}>
        <Text numberOfLines={2} style={styles.customerName}>
          {item.customer.name}
        </Text>
        <Text style={styles.charge}>{currencyFormatter.format(item.charge)}</Text>
      </View>
      <Text style={styles.mobile}>{item.customer.mobile}</Text>
      <View style={styles.cardDetails}>
        <Text style={styles.detailText}>
          {t('dashboard.type', { type: item.clothType })}
        </Text>
        <Text style={styles.detailText}>
          {t('dashboard.items', { count: item.numberOfItems })}
        </Text>
        <Text style={styles.detailText}>
          {t('dashboard.delivery', {
            date: new Intl.DateTimeFormat(
              i18n.language === 'ml' ? 'ml-IN' : 'en-IN',
            ).format(new Date(item.deliveryDate)),
          })}
        </Text>
      </View>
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
        <Text style={styles.title}>{t('dashboard.title')}</Text>
      </View>
      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t('dashboard.noOrders')}</Text>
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
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  list: {
    padding: 16,
  },
  orderCard: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  customerName: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    flexShrink: 1,
  },
  charge: {
    flexShrink: 0,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginLeft: 8,
  },
  mobile: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  cardDetails: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 40,
    fontSize: 16,
  },
});
