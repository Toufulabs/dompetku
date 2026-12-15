import { colorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import { usePreferencesStore } from '@/stores/preferences-store';
import type { ThemeMode } from '@/types';

/**
 * Menerapkan preferensi tema ke NativeWind (strategi `darkMode: 'class'`).
 * Dipanggil sekali di root layout.
 */
export const useThemeSync = (): ThemeMode => {
  const themeMode = usePreferencesStore((state) => state.themeMode);

  useEffect(() => {
    colorScheme.set(themeMode);
  }, [themeMode]);

  return themeMode;
};

/** Apakah tampilan sekarang benar-benar gelap (termasuk mode "system"). */
export const useIsDarkMode = (): boolean => {
  const themeMode = usePreferencesStore((state) => state.themeMode);
  const systemScheme = useSystemColorScheme();

  if (themeMode === 'system') return systemScheme === 'dark';
  return themeMode === 'dark';
};

export const useThemeMode = () => {
  const themeMode = usePreferencesStore((state) => state.themeMode);
  const setThemeMode = usePreferencesStore((state) => state.setThemeMode);
  return { themeMode, setThemeMode };
};
