import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { useAuthStore } from '@/stores/auth-store';
import { confirm, useConfirmStore } from '@/stores/confirm-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import { showToast, useToastStore } from '@/stores/toast-store';
import { useUpdateStore } from '@/stores/update-store';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isReady: false });
  });

  it('mengatur user dan status ready', () => {
    const user = {
      id: 'u1',
      email: 'a@b.c',
      displayName: 'A',
      avatarUrl: null,
      phoneNumber: null,
      birthDate: null,
      timezone: 'Asia/Jakarta',
      currency: 'IDR',
    };
    useAuthStore.getState().setUser(user);
    useAuthStore.getState().setReady(true);
    expect(useAuthStore.getState()).toMatchObject({ user, isReady: true });
  });
});

describe('useSelectedPeriodStore', () => {
  beforeEach(() => {
    useSelectedPeriodStore.setState({ periodId: null });
  });

  it('memilih dan mereset periode', () => {
    useSelectedPeriodStore.getState().setPeriodId('p1');
    expect(useSelectedPeriodStore.getState().periodId).toBe('p1');
    useSelectedPeriodStore.getState().reset();
    expect(useSelectedPeriodStore.getState().periodId).toBeNull();
  });
});

describe('useToastStore', () => {
  beforeEach(() => {
    useToastStore.setState({ current: null });
  });

  it('menampilkan toast dengan varian default info', () => {
    showToast('Halo');
    expect(useToastStore.getState().current).toMatchObject({
      message: 'Halo',
      variant: 'info',
    });
  });

  it('menaikkan id dan menyimpan varian', () => {
    showToast('Satu', 'success');
    const first = useToastStore.getState().current;
    showToast('Dua', 'error');
    const second = useToastStore.getState().current;
    expect(second?.id).toBe((first?.id ?? 0) + 1);
    expect(second).toMatchObject({ message: 'Dua', variant: 'error' });
  });

  it('menyembunyikan toast', () => {
    showToast('Halo');
    useToastStore.getState().hide();
    expect(useToastStore.getState().current).toBeNull();
  });
});

describe('useConfirmStore', () => {
  beforeEach(() => {
    useConfirmStore.setState({ options: null, resolver: null });
  });

  it('membuka dialog dan resolve true', async () => {
    const promise = confirm({ title: 'Keluar?', message: 'Yakin' });
    expect(useConfirmStore.getState().options).toEqual({ title: 'Keluar?', message: 'Yakin' });
    useConfirmStore.getState().resolve(true);
    await expect(promise).resolves.toBe(true);
    expect(useConfirmStore.getState()).toMatchObject({ options: null, resolver: null });
  });

  it('resolve false dan resolve tanpa resolver aman', async () => {
    const promise = confirm({ title: 'Hapus?', message: 'Hapus data' });
    useConfirmStore.getState().resolve(false);
    await expect(promise).resolves.toBe(false);
    expect(() => useConfirmStore.getState().resolve(true)).not.toThrow();
  });
});

describe('usePreferencesStore', () => {
  beforeEach(() => {
    usePreferencesStore.setState({ themeMode: 'system' });
  });

  it('mengganti tema', () => {
    expect(usePreferencesStore.getState().themeMode).toBe('system');
    usePreferencesStore.getState().setThemeMode('dark');
    expect(usePreferencesStore.getState().themeMode).toBe('dark');
    usePreferencesStore.getState().setThemeMode('light');
    expect(usePreferencesStore.getState().themeMode).toBe('light');
  });

  it('menyimpan hanya themeMode ke storage', async () => {
    jest.useFakeTimers();
    expect(
      usePreferencesStore.persist.getOptions().partialize?.({ themeMode: 'dark', setThemeMode: jest.fn() }),
    ).toEqual({ themeMode: 'dark' });
    jest.useRealTimers();
  });

describe('useUpdateStore', () => {
  beforeEach(() => {
    useUpdateStore.setState({ dismissedVersion: null });
  });

  it('menyimpan versi yang dilewati', () => {
    useUpdateStore.getState().dismiss('1.4.0');
    expect(useUpdateStore.getState().dismissedVersion).toBe('1.4.0');
    expect(
      useUpdateStore.persist.getOptions().partialize?.({
        dismissedVersion: '1.4.0',
        dismiss: jest.fn(),
      }),
    ).toEqual({ dismissedVersion: '1.4.0' });
  });
});

describe('useToastStore default varian', () => {
  beforeEach(() => {
    useToastStore.setState({ current: null });
  });

  it('show tanpa varian memakai info', () => {
    useToastStore.getState().show('Langsung');
    expect(useToastStore.getState().current).toMatchObject({
      message: 'Langsung',
      variant: 'info',
    });
  });
});
});
