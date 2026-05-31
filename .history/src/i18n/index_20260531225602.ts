import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import zh from './zh';
import en from './en';
import { useMemo } from 'react';
import { useSettings } from '../store/settings';

const i18n = new I18n({ zh, en });
i18n.enableFallback = true;

export function t(key: string, params?: Record<string, any>) {
  const val = i18n.t(key, params as any);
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
  return useMemo(() => {
    i18n.locale = locale;
    return (key: string, params?: Record<string, any>) => t(key, params);
  }, [locale]);
}
