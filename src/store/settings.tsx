import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type LanguageSetting = 'system' | 'zh' | 'en';
export type MeasurementSystem = 'NZ' | 'AU' | 'US';
export type ThemeSetting = 'system' | 'light' | 'dark';

export interface AppSettings {
  language: LanguageSetting;
  measurementSystem: MeasurementSystem;
  theme: ThemeSetting;
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'system',
  measurementSystem: 'NZ',
  theme: 'system',
};

const STORAGE_KEY = '@wok_translate/settings/v1';

type Action =
  | { type: 'setLanguage'; payload: LanguageSetting }
  | { type: 'setMeasurementSystem'; payload: MeasurementSystem }
  | { type: 'setTheme'; payload: ThemeSetting }
  | { type: 'merge'; payload: Partial<AppSettings> };

function reducer(state: AppSettings, action: Action): AppSettings {
  switch (action.type) {
    case 'setLanguage':
      return { ...state, language: action.payload };
    case 'setMeasurementSystem':
      return { ...state, measurementSystem: action.payload };
    case 'setTheme':
      return { ...state, theme: action.payload };
    case 'merge':
      return { ...state, ...action.payload } as AppSettings;
    default:
      return state;
  }
}

const SettingsContext = createContext<{
  settings: AppSettings;
  setLanguage: (l: LanguageSetting) => void;
  setMeasurementSystem: (m: MeasurementSystem) => void;
  setTheme: (t: ThemeSetting) => void;
} | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, dispatch] = useReducer(reducer, DEFAULT_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load saved settings once
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<AppSettings>;
        if (mounted) dispatch({ type: 'merge', payload: parsed });
      } catch (err) {
        console.warn('Failed to load settings', err);
      } finally {
        if (mounted) setIsHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Persist only after the initial storage value has been loaded.
  useEffect(() => {
    if (!isHydrated) return;
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (err) {
        console.warn('Failed to persist settings', err);
      }
    })();
  }, [isHydrated, settings]);

  const value = {
    settings,
    setLanguage: (l: LanguageSetting) => dispatch({ type: 'setLanguage', payload: l }),
    setMeasurementSystem: (m: MeasurementSystem) => dispatch({ type: 'setMeasurementSystem', payload: m }),
    setTheme: (t: ThemeSetting) => dispatch({ type: 'setTheme', payload: t }),
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
