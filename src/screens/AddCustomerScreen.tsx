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
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { addCustomer } from '../services/supabaseData';
import { useAuth } from '../utils/AuthContext';

export default function AddCustomerScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { shopId } = useAuth();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [saving, setSaving] = useState(false);

  const saveCustomer = async () => {
    if (!name.trim()) {
      Alert.alert(t('common.error'), t('customers.nameRequired'));
      return;
    }
    if (!mobile.trim()) {
      Alert.alert(t('common.error'), t('customers.mobileRequired'));
      return;
    }
    if (!shopId) {
      Alert.alert(t('common.error'), t('customers.shopRequired'));
      return;
    }

    setSaving(true);
    try {
      await addCustomer(shopId, name, mobile);
      router.back();
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('customers.saveFailed', {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t('customers.add')}</Text>
        <Text style={styles.label}>{t('customers.name')}</Text>
        <TextInput
          accessibilityLabel={t('customers.name')}
          style={styles.input}
          placeholder={t('customers.enterName')}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          editable={!saving}
          maxLength={120}
        />
        <Text style={styles.label}>{t('customers.mobile')}</Text>
        <TextInput
          accessibilityLabel={t('customers.mobile')}
          style={styles.input}
          placeholder={t('customers.enterMobile')}
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          editable={!saving}
          maxLength={30}
        />
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={() => void saveCustomer()}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t('common.save')}</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={saving}
        >
          <Text style={styles.cancelText}>{t('common.cancel')}</Text>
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
    gap: 12,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  title: { color: '#1f2937', fontSize: 24, fontWeight: '700' },
  label: { color: '#374151', fontSize: 14, fontWeight: '600' },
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
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
  },
  buttonDisabled: { backgroundColor: '#93c5fd' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: { color: '#4b5563', fontSize: 15, fontWeight: '600' },
});
