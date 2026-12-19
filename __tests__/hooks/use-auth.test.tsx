import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import {
  useAuthBootstrap,
  useAuthReady,
  useCurrentUser,
  useSignIn,
  useSignOut,
  useUpdateProfile,
} from '@/hooks/use-auth';
import { ApiError } from '@/lib/errors';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import { showToast } from '@/stores/toast-store';
import { makeUser } from '../test-utils/fixtures';
import { createQueryWrapper } from '../test-utils/query-wrapper';

jest.mock('@/services/auth.service', () => ({
  authService: {
    getCurrentUser: jest.fn(),
    onAuthStateChange: jest.fn(),
    signInWithGoogle: jest.fn(),
    signOut: jest.fn(),
    updateProfile: jest.fn(),
  },
}));

jest.mock('@/stores/toast-store', () => ({ showToast: jest.fn() }));

const service = authService as unknown as {
  getCurrentUser: jest.Mock<(...args: any[]) => any>;
  onAuthStateChange: jest.Mock<(...args: any[]) => any>;
  signInWithGoogle: jest.Mock<(...args: any[]) => any>;
  signOut: jest.Mock<(...args: any[]) => any>;
  updateProfile: jest.Mock<(...args: any[]) => any>;
};
const toast = showToast as unknown as jest.Mock<(...args: any[]) => any>;
const user = makeUser();

describe('use-auth selectors', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isReady: false });
    useSelectedPeriodStore.setState({ periodId: null });
    jest.clearAllMocks();
  });

  it('useCurrentUser dan useAuthReady mengikuti store', async () => {
    const current = await renderHook(() => useCurrentUser());
    const ready = await renderHook(() => useAuthReady());
    expect(current.result.current).toBeNull();
    expect(ready.result.current).toBe(false);

    await act(async () => {
      useAuthStore.setState({ user, isReady: true });
    });
    expect(current.result.current).toEqual(user);
    expect(ready.result.current).toBe(true);
  });

  it('useAuthBootstrap memuat user awal dan berlangganan perubahan', async () => {
    let listener: ((u: typeof user | null) => void) | null = null;
    const unsubscribe = jest.fn();
    service.getCurrentUser.mockResolvedValue(user);
    service.onAuthStateChange.mockImplementation((callback: (u: typeof user | null) => void) => {
      listener = callback;
      return unsubscribe;
    });

    useSelectedPeriodStore.setState({ periodId: 'period-1' });
    const { unmount } = await renderHook(() => useAuthBootstrap());

    await waitFor(() => expect(useAuthStore.getState().isReady).toBe(true));
    expect(useAuthStore.getState().user).toEqual(user);

    await act(async () => listener?.(null));
    expect(useAuthStore.getState().user).toBeNull();
    expect(useSelectedPeriodStore.getState().periodId).toBeNull();

    await act(async () => listener?.(user));
    expect(useAuthStore.getState().user).toEqual(user);

    await unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('useAuthBootstrap tetap ready walau getCurrentUser gagal', async () => {
    service.getCurrentUser.mockRejectedValue(new Error('jaringan'));
    service.onAuthStateChange.mockReturnValue(jest.fn());
    await renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().isReady).toBe(true));
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('useSignIn sukses mengatur user dan toast', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const clearSpy = jest.spyOn(client, 'clear');
    service.signInWithGoogle.mockResolvedValue(user);
    const { result } = await renderHook(() => useSignIn(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(useAuthStore.getState().user).toEqual(user);
    expect(clearSpy).toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith('Selamat datang, Wildan Fathir!', 'success');
  });

  it('useSignIn mengabaikan error cancelled dan menampilkan error lain', async () => {
    const { Wrapper } = createQueryWrapper();
    service.signInWithGoogle.mockRejectedValue(new ApiError('Login dibatalkan.', 499, 'cancelled'));
    const { result } = await renderHook(() => useSignIn(), { wrapper: Wrapper });
    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).not.toHaveBeenCalled();

    service.signInWithGoogle.mockRejectedValue(new ApiError('Server rusak.', 500));
    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('Server rusak.', 'error');
  });

  it('useSignOut sukses dan gagal', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const clearSpy = jest.spyOn(client, 'clear');
    useAuthStore.setState({ user });
    useSelectedPeriodStore.setState({ periodId: 'period-1' });
    service.signOut.mockResolvedValue(undefined);
    const { result } = await renderHook(() => useSignOut(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync();
    });
    expect(useAuthStore.getState().user).toBeNull();
    expect(useSelectedPeriodStore.getState().periodId).toBeNull();
    expect(clearSpy).toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith('Anda telah keluar.', 'info');

    service.signOut.mockRejectedValue(new ApiError('gagal keluar', 500));
    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('gagal keluar', 'error');
  });

it('useUpdateProfile sukses dan gagal', async () => {
  const { Wrapper } = createQueryWrapper();
  const updated = makeUser({ displayName: 'Nama Baru' });
  service.updateProfile.mockResolvedValue(updated);
  const { result } = await renderHook(() => useUpdateProfile(), { wrapper: Wrapper });

  const input = {
    displayName: 'Nama Baru',
    phoneNumber: '',
    birthDate: '',
    timezone: 'Asia/Jakarta',
    currency: 'IDR',
  };
  await act(async () => {
    await result.current.mutateAsync(input);
  });
  expect(useAuthStore.getState().user).toEqual(updated);
  expect(toast).toHaveBeenCalledWith('Profil berhasil diperbarui.', 'success');

  service.updateProfile.mockRejectedValue(new ApiError('Gagal simpan', 422));
  await act(async () => {
    await expect(result.current.mutateAsync(input)).rejects.toBeInstanceOf(ApiError);
  });
  expect(toast).toHaveBeenCalledWith('Gagal simpan', 'error');
});

describe('useAuthBootstrap unmount sebelum promise selesai', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isReady: false });
    jest.clearAllMocks();
  });

  it('mengabaikan getCurrentUser yang resolve/reject setelah unmount', async () => {
    let resolveUser: (value: typeof user | null) => void = () => undefined;
    service.getCurrentUser.mockReturnValue(
      new Promise((resolve) => {
        resolveUser = resolve;
      }),
    );
    service.onAuthStateChange.mockReturnValue(jest.fn());
    const first = await renderHook(() => useAuthBootstrap());
    await first.unmount();
    await act(async () => {
      resolveUser(user);
    });
    expect(useAuthStore.getState().user).toBeNull();

    let rejectUser: (reason?: unknown) => void = () => undefined;
    service.getCurrentUser.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectUser = reject;
      }),
    );
    const second = await renderHook(() => useAuthBootstrap());
    await second.unmount();
    await act(async () => {
      rejectUser(new Error('gagal'));
    });
    expect(useAuthStore.getState().isReady).toBe(false);
  });
});
});
