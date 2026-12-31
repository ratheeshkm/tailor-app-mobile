import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

interface AppLockScreenProps {
  onUnlock: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export default function AppLockScreen({
  onUnlock,
  onSignOut,
}: AppLockScreenProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const attemptedOnMount = useRef(false);

  const unlock = useCallback(async () => {
    setLoading(true);
    try {
      await onUnlock();
    } catch (error) {
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setLoading(false);
    }
  }, [onUnlock, t]);

  useEffect(() => {
    if (!attemptedOnMount.current) {
      attemptedOnMount.current = true;
      void unlock();
    }
  }, [unlock]);

  const signOut = async () => {
    setLoading(true);
    try {
      await onSignOut();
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
    <View style={styles.container}>
      <Text style={styles.title}>{t('auth.appLockedTitle')}</Text>
      <Text style={styles.description}>{t('auth.appLockedDescription')}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        disabled={loading}
        onPress={unlock}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{t('auth.unlockApp')}</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        disabled={loading}
        onPress={signOut}
        style={styles.signOutButton}
      >
        <Text style={styles.signOutText}>{t('auth.signOut')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: '#f3f4f6',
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
  button: {
    minHeight: 50,
    minWidth: 180,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  signOutButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  signOutText: {
    color: '#4b5563',
    fontSize: 15,
    fontWeight: '600',
  },
});
