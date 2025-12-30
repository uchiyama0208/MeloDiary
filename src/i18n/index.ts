import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { NativeModules, Platform } from 'react-native';
import { MMKV } from 'react-native-mmkv';

import ja from './ja';
import en from './en';

const storage = new MMKV({ id: 'i18n-storage' });

const getDeviceLanguage = (): string => {
  let locale = 'en';

  try {
    if (Platform.OS === 'ios') {
      locale =
        NativeModules.SettingsManager?.settings?.AppleLocale ||
        NativeModules.SettingsManager?.settings?.AppleLanguages?.[0] ||
        'en';
    } else {
      locale = NativeModules.I18nManager?.localeIdentifier || 'en';
    }
  } catch {
    locale = 'en';
  }

  return locale.startsWith('ja') ? 'ja' : 'en';
};

const getSavedLanguage = (): string | null => {
  try {
    return storage.getString('language') || null;
  } catch {
    return null;
  }
};

export const saveLanguage = (lang: 'ja' | 'en' | 'system'): void => {
  try {
    storage.set('language', lang);
    if (lang === 'system') {
      i18n.changeLanguage(getDeviceLanguage());
    } else {
      i18n.changeLanguage(lang);
    }
  } catch (error) {
    console.error('Failed to save language:', error);
  }
};

const getInitialLanguage = (): string => {
  const saved = getSavedLanguage();
  if (saved && saved !== 'system') {
    return saved;
  }
  return getDeviceLanguage();
};

i18n.use(initReactI18next).init({
  resources: {
    ja: { translation: ja },
    en: { translation: en },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
