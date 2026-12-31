import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppLanguageProvider, useAppLanguage } from '../lib/AppLanguageProvider';
import { AuthProvider, useAuth } from '../utils/AuthContext';
import AppLockScreen from '../components/AppLockScreen';

SplashScreen.preventAutoHideAsync().catch((error) => {
  console.warn('Unable to keep the splash screen visible:', error);
});

function RootNavigator() {
  const {
    authError,
    isAuthenticated,
    isLocked,
    loading,
    logout,
    retryInitialization,
    shopId,
    unlockDevice,
  } = useAuth();
  const {
    error: languageError,
    hasSelectedLanguage,
    isReady: languageReady,
    retryInitialization: retryLanguageInitialization,
  } = useAppLanguage();

  useEffect(() => {
    if (!loading && (languageReady || languageError)) {
      SplashScreen.hideAsync().catch((error) => {
        console.warn('Unable to hide the splash screen:', error);
      });
    }
  }, [languageError, languageReady, loading]);

  if (loading || (!languageReady && !languageError)) {
    return null;
  }

  if (authError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Unable to load your account</Text>
        <Text style={styles.errorMessage}>{authError.message}</Text>
        <Pressable
          onPress={() => void retryInitialization()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (languageError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>
          Unable to load language settings / ഭാഷാ ക്രമീകരണങ്ങൾ ലോഡ് ചെയ്യാനായില്ല
        </Text>
        <Text style={styles.errorMessage}>{languageError.message}</Text>
        <Pressable
          onPress={retryLanguageInitialization}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>
            Retry / വീണ്ടും ശ്രമിക്കുക
          </Text>
        </Pressable>
      </View>
    );
  }

  if (isAuthenticated && isLocked) {
    return <AppLockScreen onUnlock={unlockDevice} onSignOut={logout} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!hasSelectedLanguage} redirectTo="/">
        <Stack.Screen name="language" />
      </Stack.Protected>
      <Stack.Protected
        guard={hasSelectedLanguage && !isAuthenticated}
        redirectTo="/"
      >
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected
        guard={hasSelectedLanguage && isAuthenticated && !shopId}
        redirectTo="/"
      >
        <Stack.Screen name="shop-setup" />
      </Stack.Protected>
      <Stack.Protected
        guard={hasSelectedLanguage && isAuthenticated && Boolean(shopId)}
        redirectTo="/"
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="customer/add" />
        <Stack.Screen name="order/[id]" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppLanguageProvider>
      <AuthProvider>
        <StatusBar style="auto" />
        <RootNavigator />
      </AuthProvider>
    </AppLanguageProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: '#f3f4f6',
  },
  errorTitle: {
    color: '#1f2937',
    fontSize: 20,
    fontWeight: '700',
  },
  errorMessage: {
    color: '#4b5563',
    fontSize: 15,
    lineHeight: 22,
  },
  retryButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
