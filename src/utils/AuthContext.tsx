import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface AuthUser {
  id: string;
  phone: string | null;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  loading: boolean;
  shopId: string | null;
  shopName: string | null;
  authError: Error | null;
  isLocked: boolean;
  deviceLockAvailable: boolean;
  requestPhoneOtp: (phone: string) => Promise<void>;
  verifyPhoneOtp: (phone: string, token: string) => Promise<void>;
  createShop: (shopName: string) => Promise<void>;
  logout: () => Promise<void>;
  unlockDevice: () => Promise<void>;
  retryInitialization: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

async function supportsDeviceAuthentication(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  const [hasHardware, isEnrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  return hasHardware && isEnrolled;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [shopId, setShopId] = useState<string | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [authError, setAuthError] = useState<Error | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [deviceLockAvailable, setDeviceLockAvailable] = useState(false);
  const sessionRef = useRef<Session | null>(null);
  const deviceLockAvailableRef = useRef(false);
  const syncGeneration = useRef(0);

  const synchronizeSession = useCallback(
    async (session: Session | null, lockOnStart: boolean) => {
      const generation = ++syncGeneration.current;
      sessionRef.current = session;
      setAuthError(null);
      setIsAuthenticated(Boolean(session));

      if (!session) {
        setUser(null);
        setShopId(null);
        setShopName(null);
        setIsLocked(false);
        setDeviceLockAvailable(false);
        deviceLockAvailableRef.current = false;
        setLoading(false);
        return;
      }

      setUser({
        id: session.user.id,
        phone: session.user.phone ?? null,
      });
      setLoading(true);

      try {
        const [shopResult, canUseDeviceLock] = await Promise.all([
          supabase
            .from('shops')
            .select('id, shop_name')
            .maybeSingle(),
          supportsDeviceAuthentication(),
        ]);

        if (shopResult.error) {
          throw shopResult.error;
        }
        if (generation !== syncGeneration.current) {
          return;
        }

        setShopId(shopResult.data?.id ?? null);
        setShopName(shopResult.data?.shop_name ?? null);
        setDeviceLockAvailable(canUseDeviceLock);
        deviceLockAvailableRef.current = canUseDeviceLock;
        setIsLocked(lockOnStart && canUseDeviceLock);
      } catch (error) {
        if (generation === syncGeneration.current) {
          setAuthError(toError(error));
        }
      } finally {
        if (generation === syncGeneration.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') {
        void synchronizeSession(session, true);
      } else if (event === 'SIGNED_IN') {
        void synchronizeSession(session, false);
      } else if (event === 'SIGNED_OUT') {
        void synchronizeSession(null, false);
      }
    });

    return () => subscription.unsubscribe();
  }, [synchronizeSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (
        nextState === 'background' &&
        sessionRef.current &&
        deviceLockAvailableRef.current
      ) {
        setIsLocked(true);
      }
    });

    return () => subscription.remove();
  }, []);

  const requestPhoneOtp = useCallback(async (phone: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: { shouldCreateUser: true },
    });
    if (error) {
      throw error;
    }
  }, []);

  const verifyPhoneOtp = useCallback(
    async (phone: string, token: string) => {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: 'sms',
      });
      if (error) {
        throw error;
      }
      if (!data.session) {
        throw new Error('Phone verification completed without an active session.');
      }
      await synchronizeSession(data.session, false);
    },
    [synchronizeSession],
  );

  const createShop = useCallback(
    async (name: string) => {
      const currentUser = sessionRef.current?.user;
      if (!currentUser) {
        throw new Error('Sign in before creating a shop.');
      }

      const { data, error } = await supabase
        .from('shops')
        .insert({ owner_user_id: currentUser.id, shop_name: name.trim() })
        .select('id, shop_name')
        .single();

      if (error) {
        throw error;
      }

      setShopId(data.id);
      setShopName(data.shop_name);
    },
    [],
  );

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
    await synchronizeSession(null, false);
  }, [synchronizeSession]);

  const unlockDevice = useCallback(async () => {
    if (!deviceLockAvailableRef.current) {
      setIsLocked(false);
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock S3R suite',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });
    if (!result.success) {
      throw new Error(`Device authentication failed: ${result.error}`);
    }
    setIsLocked(false);
  }, []);

  const retryInitialization = useCallback(async () => {
    setLoading(true);
    setAuthError(null);
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      setAuthError(error);
      setLoading(false);
      return;
    }
    await synchronizeSession(data.session, true);
  }, [synchronizeSession]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        shopId,
        shopName,
        authError,
        isLocked,
        deviceLockAvailable,
        requestPhoneOtp,
        verifyPhoneOtp,
        createShop,
        logout,
        unlockDevice,
        retryInitialization,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
