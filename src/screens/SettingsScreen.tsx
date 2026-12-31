import { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import LanguageOptions from '../components/LanguageOptions';
import { useAppLanguage } from '../lib/AppLanguageProvider';
import { AppLanguage } from '../lib/i18n';
import { useAuth } from '../utils/AuthContext';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { language, setLanguage } = useAppLanguage();
  const { deviceLockAvailable, logout } = useAuth();
  const [saving, setSaving] = useState(false);

  const selectLanguage = async (selectedLanguage: AppLanguage) => {
    if (selectedLanguage === language) {
      return;
    }

    setSaving(true);
    try {
      await setLanguage(selectedLanguage);
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('language.saveFailed', { message: getErrorMessage(error) }),
      );
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    setSaving(true);
    try {
      await logout();
    } catch (error) {
      Alert.alert(t('common.error'), getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('settings.title')}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        <Text style={styles.description}>
          {t('settings.languageDescription')}
        </Text>
        <LanguageOptions
          selectedLanguage={language}
          disabled={saving}
          onSelect={selectLanguage}
        />
        <Text style={styles.sectionTitle}>{t('settings.deviceLock')}</Text>
        <Text style={styles.description}>
          {deviceLockAvailable
            ? t('settings.deviceLockDescription')
            : t('settings.deviceLockUnavailable')}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.signOutButton, saving && styles.signOutButtonDisabled]}
          onPress={() => void signOut()}
          disabled={saving}
        >
          <Text style={styles.signOutText}>{t('settings.signOut')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    color: '#1f2937',
    fontSize: 24,
    fontWeight: '700',
  },
  content: {
    gap: 12,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    color: '#1f2937',
    fontSize: 18,
    fontWeight: '700',
  },
  description: {
    color: '#6b7280',
    fontSize: 15,
    lineHeight: 22,
  },
  signOutButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#dc2626',
  },
  signOutButtonDisabled: { opacity: 0.6 },
  signOutText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
