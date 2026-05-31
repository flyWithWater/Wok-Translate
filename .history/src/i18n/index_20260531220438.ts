import I18n from 'i18n-js';
import * as Localization from 'expo-localization';
import zh from './zh';
import en from './en';
import { useMemo } from 'react';
import { useSettings } from '@/src/store/settings';

I18n.translations = { zh, en } as any;
I18n.fallbacks = true;

export function t(key: string, params?: Record<string, any>) {
  const val = I18n.t(key, params);
  if (typeof val === 'string' && val === key) {
    console.warn('Missing i18n key:', key);
  }
  return val as string;
}

function resolveLocale(languageSetting: 'system' | 'zh' | 'en') {
  if (languageSetting === 'system') {
    const code = Localization.getLocales()[0]?.languageCode ?? 'en';
    return code.startsWith('zh') ? 'zh' : 'en';
  }
  return languageSetting === 'zh' ? 'zh' : 'en';
}

export function useT() {
  const { settings } = useSettings();
  const locale = resolveLocale(settings.language);
  // Changing locale should produce new t referentially
  return useMemo(() => {
    I18n.locale = locale;
    return t;
  }, [locale]);
}
