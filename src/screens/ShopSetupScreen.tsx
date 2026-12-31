import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../utils/AuthContext';

export default function ShopSetupScreen() {
  const { t } = useTranslation();
  const { createShop, logout } = useAuth();
  const [shopName, setShopName] = useState('');
  const [loading, setLoading] = useState(false);

  const saveShop = async () => {
    const name = shopName.trim();
    if (!name) {
      Alert.alert(t('common.error'), t('shopSetup.nameRequired'));
      return;
    }

    setLoading(true);
    try {
      await createShop(name);
    } catch (error) {
      Alert.alert(
        t('shopSetup.saveFailedTitle'),
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await logout();
    } catch (error) {
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t('shopSetup.title')}</Text>
        <Text style={styles.description}>{t('shopSetup.description')}</Text>
        <TextInput
          accessibilityLabel={t('shopSetup.nameLabel')}
          style={styles.input}
          placeholder={t('shopSetup.namePlaceholder')}
          value={shopName}
          onChangeText={setShopName}
          autoCapitalize="words"
          editable={!loading}
          maxLength={120}
        />
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={() => void saveShop()}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t('shopSetup.save')}</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => void signOut()}
          disabled={loading}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryText}>{t('auth.signOut')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f3f4f6',
  },
  content: {
    gap: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  title: {
    color: '#1f2937',
    fontSize: 24,
    fontWeight: '700',
  },
  description: {
    color: '#6b7280',
    fontSize: 15,
    lineHeight: 22,
  },
  input: {
    minHeight: 50,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    fontSize: 16,
  },
  button: {
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
  },
  buttonDisabled: {
    backgroundColor: '#93c5fd',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryText: {
    color: '#4b5563',
    fontSize: 15,
    fontWeight: '600',
  },
});
