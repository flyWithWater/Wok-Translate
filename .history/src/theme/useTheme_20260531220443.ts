import { useColorScheme as _useColorScheme } from 'react-native';
import { useSettings } from '@/src/store/settings';
import { darkColors, lightColors, ThemeColors } from './colors';

export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const { settings } = useSettings();
  const sys = _useColorScheme();
  const isDark = settings.theme === 'system' ? sys === 'dark' : settings.theme === 'dark';
  const colors = isDark ? darkColors : lightColors;
  return { colors, isDark };
}
