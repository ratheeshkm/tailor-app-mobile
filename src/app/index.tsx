import { Redirect } from 'expo-router';
import { useAppLanguage } from '../lib/AppLanguageProvider';
import { useAuth } from '../utils/AuthContext';

export default function IndexRoute() {
  const { isAuthenticated, loading, shopId } = useAuth();
  const { hasSelectedLanguage, isReady } = useAppLanguage();

  if (loading || !isReady) {
    return null;
  }

  if (!hasSelectedLanguage) {
    return <Redirect href="/language" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)" />;
  }

  return <Redirect href={shopId ? '/(tabs)' : '/shop-setup'} />;
}
