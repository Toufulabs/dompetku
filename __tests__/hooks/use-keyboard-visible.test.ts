import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { Keyboard, Platform } from 'react-native';
import { useKeyboardVisible } from '@/hooks/use-keyboard-visible';

const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

let listeners: Record<string, () => void> = {};
const removeSpy = jest.fn();

describe('useKeyboardVisible', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    listeners = {};
    removeSpy.mockClear();
    jest.spyOn(Keyboard, 'addListener').mockImplementation((event, callback) => {
      listeners[event] = callback as unknown as () => void;
      return { remove: removeSpy } as never;
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('true saat keyboard muncul dan false setelah jeda saat disembunyikan', async () => {
    const { result } = await renderHook(() => useKeyboardVisible());
    expect(result.current).toBe(false);

    await act(async () => listeners[showEvent]());
    expect(result.current).toBe(true);

    await act(async () => listeners[hideEvent]());
    expect(result.current).toBe(true);

    await act(async () => {
      jest.advanceTimersByTime(160);
    });
    expect(result.current).toBe(false);
  });

  it('membatalkan penyembunyian bila keyboard muncul lagi', async () => {
    const { result } = await renderHook(() => useKeyboardVisible());
    await act(async () => listeners[showEvent]());
    await act(async () => listeners[hideEvent]());
    await act(async () => {
      jest.advanceTimersByTime(100);
    });
    await act(async () => listeners[showEvent]());
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe(true);
  });

  it('membersihkan listener dan timer saat unmount', async () => {
    const { unmount } = await renderHook(() => useKeyboardVisible());
    await act(async () => listeners[hideEvent]());
    await unmount();
    expect(removeSpy).toHaveBeenCalledTimes(2);
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
  });

describe('useKeyboardVisible varian lain', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    listeners = {};
    removeSpy.mockClear();
    jest.spyOn(Keyboard, 'addListener').mockImplementation((event, callback) => {
      listeners[event] = callback as unknown as () => void;
      return { remove: removeSpy } as never;
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('memakai event android saat Platform.OS android', async () => {
    const original = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    const { result } = await renderHook(() => useKeyboardVisible());
    await act(async () => listeners.keyboardDidShow());
    expect(result.current).toBe(true);
    await act(async () => listeners.keyboardDidHide());
    await act(async () => listeners.keyboardDidHide());
    await act(async () => {
      jest.advanceTimersByTime(160);
    });
    expect(result.current).toBe(false);
    Object.defineProperty(Platform, 'OS', { value: original, configurable: true });
  });
});
});
