import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en.json';
import ml from '../locales/ml.json';

export type AppLanguage = 'en' | 'ml';

const LANGUAGE_STORAGE_KEY = 'app_language';

let initializationPromise:
  | Promise<{ language: AppLanguage; hasSelectedLanguage: boolean }>
  | undefined;

function isAppLanguage(language: string | null): language is AppLanguage {
  return language === 'en' || language === 'ml';
}

function getDeviceLanguage(): AppLanguage {
  return Localization.getLocales()[0]?.languageCode === 'ml' ? 'ml' : 'en';
}

export function initI18n(): Promise<{
  language: AppLanguage;
  hasSelectedLanguage: boolean;
}> {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      const hasSelectedLanguage = isAppLanguage(savedLanguage);
      const language = hasSelectedLanguage ? savedLanguage : getDeviceLanguage();

      if (i18n.isInitialized) {
        await i18n.changeLanguage(language);
      } else {
        await i18n.use(initReactI18next).init({
          resources: {
            en: { translation: en },
            ml: { translation: ml },
          },
          lng: language,
          fallbackLng: 'en',
          supportedLngs: ['en', 'ml'],
          interpolation: {
            escapeValue: false,
          },
          react: {
            useSuspense: false,
          },
        });
      }

      return { language, hasSelectedLanguage };
    })().catch((error: unknown) => {
      initializationPromise = undefined;
      throw error;
    });
  }

  return initializationPromise;
}

export async function setAppLanguage(language: AppLanguage): Promise<void> {
  await initI18n();
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export default i18n;
