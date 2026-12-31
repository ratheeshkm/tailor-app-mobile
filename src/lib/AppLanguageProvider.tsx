import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  AppLanguage,
  initI18n,
  setAppLanguage as persistAppLanguage,
} from './i18n';

interface AppLanguageContextValue {
  isReady: boolean;
  hasSelectedLanguage: boolean;
  language: AppLanguage;
  error: Error | null;
  setLanguage: (language: AppLanguage) => Promise<void>;
  retryInitialization: () => void;
}

interface AppLanguageProviderProps {
  children: React.ReactNode;
}

const AppLanguageContext = createContext<AppLanguageContextValue | null>(null);

export function AppLanguageProvider({ children }: AppLanguageProviderProps) {
  const [attempt, setAttempt] = useState(0);
  const [languageState, setLanguageState] = useState({
    isReady: false,
    hasSelectedLanguage: false,
    language: 'en' as AppLanguage,
    error: null as Error | null,
  });

  useEffect(() => {
    let active = true;

    initI18n()
      .then(({ language, hasSelectedLanguage }) => {
        if (active) {
          setLanguageState({
            isReady: true,
            hasSelectedLanguage,
            language,
            error: null,
          });
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to initialize app language:', error);
        if (active) {
          setLanguageState({
            isReady: false,
            hasSelectedLanguage: false,
            language: 'en',
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const setLanguage = useCallback(async (language: AppLanguage) => {
    await persistAppLanguage(language);
    setLanguageState((current) => ({
      ...current,
      isReady: true,
      hasSelectedLanguage: true,
      language,
      error: null,
    }));
  }, []);

  const retryInitialization = useCallback(() => {
    setLanguageState((current) => ({ ...current, error: null }));
    setAttempt((current) => current + 1);
  }, []);

  return (
    <AppLanguageContext.Provider
      value={{ ...languageState, setLanguage, retryInitialization }}
    >
      {children}
    </AppLanguageContext.Provider>
  );
}

export function useAppLanguage(): AppLanguageContextValue {
  const context = useContext(AppLanguageContext);
  if (!context) {
    throw new Error('useAppLanguage must be used within AppLanguageProvider.');
  }
  return context;
}
