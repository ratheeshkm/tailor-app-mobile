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

function normalizePhone(phone: string): string {
  return phone.trim().replace(/[\s()-]/g, '');
}

export default function LoginScreen() {
  const { t } = useTranslation();
  const { requestPhoneOtp, verifyPhoneOtp } = useAuth();
  const [phone, setPhone] = useState('');
  const [token, setToken] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendCode = async () => {
    const normalizedPhone = normalizePhone(phone);
    if (!/^\+[1-9]\d{6,14}$/.test(normalizedPhone)) {
      Alert.alert(t('common.error'), t('auth.phoneFormatError'));
      return;
    }

    setLoading(true);
    try {
      await requestPhoneOtp(normalizedPhone);
      setPhone(normalizedPhone);
      setCodeSent(true);
      setToken('');
    } catch (error) {
      Alert.alert(
        t('auth.otpSendFailedTitle'),
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    const normalizedToken = token.trim();
    if (!/^\d{6}$/.test(normalizedToken)) {
      Alert.alert(t('common.error'), t('auth.otpFormatError'));
      return;
    }

    setLoading(true);
    try {
      await verifyPhoneOtp(normalizePhone(phone), normalizedToken);
    } catch (error) {
      Alert.alert(
        t('auth.otpVerifyFailedTitle'),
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
        <Text style={styles.title}>{t('auth.loginTitle')}</Text>
        <Text style={styles.subtitle}>{t('auth.phoneLoginSubtitle')}</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>{t('auth.phoneNumber')}</Text>
          <TextInput
            accessibilityLabel={t('auth.phoneNumber')}
            style={styles.input}
            placeholder={t('auth.phonePlaceholder')}
            value={phone}
            onChangeText={setPhone}
            autoCapitalize="none"
            autoComplete="tel"
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            editable={!codeSent && !loading}
          />
          <Text style={styles.hint}>{t('auth.phoneFormatHint')}</Text>
        </View>

        {codeSent ? (
          <>
            <Text style={styles.status}>
              {t('auth.otpSent', { phone })}
            </Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('auth.otpCode')}</Text>
              <TextInput
                accessibilityLabel={t('auth.otpCode')}
                style={styles.input}
                placeholder={t('auth.otpPlaceholder')}
                value={token}
                onChangeText={(value) =>
                  setToken(value.replace(/\D/g, '').slice(0, 6))
                }
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                maxLength={6}
                editable={!loading}
              />
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={() => void verifyCode()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>{t('auth.verifyCode')}</Text>
              )}
            </TouchableOpacity>
            <View style={styles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => void sendCode()}
                disabled={loading}
              >
                <Text style={styles.link}>{t('auth.resendCode')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setCodeSent(false);
                  setToken('');
                }}
                disabled={loading}
              >
                <Text style={styles.link}>{t('auth.changePhone')}</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <TouchableOpacity
            accessibilityRole="button"
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={() => void sendCode()}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t('auth.sendCode')}</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    minHeight: 50,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  hint: {
    marginTop: 6,
    color: '#6b7280',
    fontSize: 13,
  },
  status: {
    color: '#374151',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  button: {
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#93c5fd',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginTop: 24,
  },
  link: {
    color: '#2563eb',
    fontSize: 15,
    fontWeight: '600',
  },
});
