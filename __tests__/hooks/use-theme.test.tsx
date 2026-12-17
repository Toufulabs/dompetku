import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { colorScheme } from 'nativewind';
import * as RN from 'react-native';
import { useIsDarkMode, useThemeMode, useThemeSync } from '@/hooks/use-theme';
import { usePreferencesStore } from '@/stores/preferences-store';

const setMock = colorScheme.set as unknown as jest.Mock<(...args: any[]) => any>;

describe('use-theme', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    usePreferencesStore.setState({ themeMode: 'system' });
  });

  it('useThemeSync menyinkronkan colorScheme', async () => {
    const { result } = await renderHook(() => useThemeSync());
    expect(result.current).toBe('system');
    expect(setMock).toHaveBeenCalledWith('system');

    await act(async () => usePreferencesStore.setState({ themeMode: 'dark' }));
    expect(result.current).toBe('dark');
    expect(setMock).toHaveBeenLastCalledWith('dark');
  });

  it('useIsDarkMode mengikuti mode tersimpan', async () => {
    usePreferencesStore.setState({ themeMode: 'dark' });
    const dark = await renderHook(() => useIsDarkMode());
    expect(dark.result.current).toBe(true);

    usePreferencesStore.setState({ themeMode: 'light' });
    const light = await renderHook(() => useIsDarkMode());
    expect(light.result.current).toBe(false);
  });

  it('useIsDarkMode mode system mengikuti skema perangkat', async () => {
    const spy = jest.spyOn(RN, 'useColorScheme').mockReturnValue('dark');
    const { result } = await renderHook(() => useIsDarkMode());
    expect(result.current).toBe(true);
    spy.mockReturnValue('light');
    const light = await renderHook(() => useIsDarkMode());
    expect(light.result.current).toBe(false);
    spy.mockRestore();
  });

  it('useThemeMode mengembalikan mode dan setter', async () => {
    const { result } = await renderHook(() => useThemeMode());
    expect(result.current.themeMode).toBe('system');
    await act(async () => result.current.setThemeMode('light'));
    expect(usePreferencesStore.getState().themeMode).toBe('light');
  });
});
