import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import LanguageOptions from '../components/LanguageOptions';
import { useAppLanguage } from '../lib/AppLanguageProvider';
import { AppLanguage } from '../lib/i18n';
import { useAuth } from '../utils/AuthContext';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export default function LanguageScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isAuthenticated, shopId } = useAuth();
  const { language, setLanguage } = useAppLanguage();
  const [saving, setSaving] = useState(false);

  const selectLanguage = async (selectedLanguage: AppLanguage) => {
    setSaving(true);
    try {
      await setLanguage(selectedLanguage);
      router.replace(
        isAuthenticated
          ? shopId
            ? '/(tabs)'
            : '/shop-setup'
          : '/(auth)',
      );
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('language.saveFailed', { message: getErrorMessage(error) }),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('language.chooseTitle')}</Text>
        <Text style={styles.description}>
          {t('language.chooseDescription')}
        </Text>
        <LanguageOptions
          selectedLanguage={language}
          disabled={saving}
          onSelect={selectLanguage}
        />
      </View>
    </View>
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
    textAlign: 'center',
  },
  description: {
    color: '#6b7280',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
});
