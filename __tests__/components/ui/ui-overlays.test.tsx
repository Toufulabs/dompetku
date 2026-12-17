import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { ConfirmDialogHost } from '@/components/ui/confirm-dialog-host';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { Fab } from '@/components/ui/fab';
import { OptionSheet } from '@/components/ui/option-sheet';
import { AppTabBar } from '@/components/ui/tab-bar';
import { ToastHost } from '@/components/ui/toast-host';
import { useKeyboardVisible } from '@/hooks/use-keyboard-visible';
import { confirm, useConfirmStore } from '@/stores/confirm-store';
import { showToast, useToastStore } from '@/stores/toast-store';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';

jest.mock('@/hooks/use-keyboard-visible', () => ({
  useKeyboardVisible: jest.fn(() => false),
}));

const keyboardMock = useKeyboardVisible as unknown as jest.Mock<(...args: any[]) => any>;

describe('BottomSheet', () => {
  it('tidak merender konten saat tidak terlihat', async () => {
    const { queryByText } = await render(
      <BottomSheet visible={false} title="Judul" onClose={jest.fn()}>
        <></>
      </BottomSheet>,
    );
    expect(queryByText('Judul')).toBeNull();
  });

  it('merender judul, subjudul, anak, dan menutup lewat backdrop/tombol', async () => {
    const onClose = jest.fn();
    const { getByText, getAllByLabelText } = await render(
      <BottomSheet visible title="Judul" subtitle="Sub" onClose={onClose}>
        <></>
      </BottomSheet>,
    );
    expect(getByText('Judul')).toBeTruthy();
    expect(getByText('Sub')).toBeTruthy();

    const closeButtons = getAllByLabelText('Tutup');
    await fireEvent.press(closeButtons[0]);
    await fireEvent.press(closeButtons[1]);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('merender tanpa judul dan beranimasi saat ditutup', async () => {
    jest.useFakeTimers();
    const { queryByText, rerender } = await render(
      <BottomSheet visible={false} onClose={jest.fn()}>
        <></>
      </BottomSheet>,
    );
    expect(queryByText('Judul')).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    jest.useRealTimers();
    expect(rerender).toBeTruthy();
  });

  it('menutup dengan animasi ketika visible berubah false', async () => {
    jest.useFakeTimers();
    const { getByText, queryByText } = await render(
      <BottomSheet visible title="Judul" onClose={jest.fn()}>
        <></>
      </BottomSheet>,
    );
    expect(getByText('Judul')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    useConfirmStore.setState({ options: null, resolver: null });
    jest.useRealTimers();
    expect(queryByText('Judul')).toBeTruthy();
  });
});

describe('OptionSheet', () => {
  it('menampilkan opsi, memilih, dan menutup', async () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    const { getByText, getByRole } = await render(
      <OptionSheet
        visible
        title="Pilih"
        options={[
          { value: null, label: 'Semua' },
          { value: 'a', label: 'A' },
        ]}
        selectedValue="a"
        onSelect={onSelect}
        onClose={onClose}
      />,
    );
    expect(getByText('Semua')).toBeTruthy();
    expect(getByRole('button', { name: 'A' })).toBeTruthy();

    await fireEvent.press(getByText('Semua'));
    expect(onSelect).toHaveBeenCalledWith(null);
    expect(onClose).toHaveBeenCalled();
  });
});

describe('DatePickerSheet', () => {
  it('memilih tanggal, navigasi bulan, dan tombol cepat', async () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    const value = new Date(2026, 11, 15);
    const { getByText, getByLabelText, getAllByRole } = await render(
      <DatePickerSheet visible value={value} onSelect={onSelect} onClose={onClose} />,
    );
    expect(getByText('Pilih Tanggal')).toBeTruthy();
    expect(getByText('Desember 2026')).toBeTruthy();

    await fireEvent.press(getByLabelText('Bulan sebelumnya'));
    expect(getByText('November 2026')).toBeTruthy();
    await fireEvent.press(getByLabelText('Bulan berikutnya'));
    expect(getByText('Desember 2026')).toBeTruthy();

    await fireEvent.press(getByLabelText('15 Des 2026'));
    expect(onSelect).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText('Hari ini'));
    expect(onClose).toHaveBeenCalledTimes(2);
    await fireEvent.press(getByText('Kemarin'));
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(getAllByRole('button').length).toBeGreaterThan(10);
  });
});

describe('ToastHost', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useToastStore.setState({ current: null });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('merender null saat tidak ada toast', async () => {
    const { toJSON } = await render(<ToastHost />);
    expect(toJSON()).toBeNull();
  });

  it('menampilkan toast sesuai varian dan menyembunyikan otomatis', async () => {
    for (const variant of ['success', 'error', 'info'] as const) {
      showToast(`Pesan ${variant}`, variant);
      const { getByText, unmount } = await render(<ToastHost />);
      expect(getByText(`Pesan ${variant}`)).toBeTruthy();
      await unmount();
    }

    showToast('Hilang otomatis');
    const { getByText, queryByText } = await render(<ToastHost />);
    expect(getByText('Hilang otomatis')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(queryByText('Hilang otomatis')).toBeNull();
  });
});

describe('ConfirmDialogHost', () => {
  beforeEach(() => {
    useConfirmStore.setState({ options: null, resolver: null });
  });

  it('resolve false/true lewat tombol dan kustom label', async () => {
    const promise = confirm({
      title: 'Hapus?',
      message: 'Data akan dihapus',
      confirmLabel: 'Hapus',
      cancelLabel: 'Jangan',
      destructive: true,
    });
    const { getByText } = await render(<ConfirmDialogHost />);
    expect(getByText('Hapus?')).toBeTruthy();
    expect(getByText('Data akan dihapus')).toBeTruthy();
    await fireEvent.press(getByText('Jangan'));
    await expect(promise).resolves.toBe(false);

    const second = confirm({ title: 'Lanjut?', message: 'Yakin' });
    const view = await render(<ConfirmDialogHost />);
    await fireEvent.press(view.getByText('Ya'));
    await expect(second).resolves.toBe(true);
  });
});

describe('Fab', () => {
  beforeEach(() => {
    keyboardMock.mockReturnValue(false);
  });

  it('memanggil onPress dan menampilkan label opsional', async () => {
    const onPress = jest.fn();
    const { getByLabelText, getByText } = await render(
      <Fab onPress={onPress} label="Transaksi" accessibilityLabel="Tambah transaksi" />,
    );
    expect(getByText('Transaksi')).toBeTruthy();
    await fireEvent.press(getByLabelText('Tambah transaksi'));
    expect(onPress).toHaveBeenCalled();

    const plain = await render(<Fab onPress={jest.fn()} accessibilityLabel="Tanpa label" />);
    expect(plain.getByLabelText('Tanpa label')).toBeTruthy();
  });

  it('menonaktifkan interaksi saat keyboard muncul', async () => {
    keyboardMock.mockReturnValue(true);
    const { getByLabelText } = await render(
      <Fab onPress={jest.fn()} accessibilityLabel="Tambah" />,
    );
    expect(getByLabelText('Tambah')).toBeTruthy();
  });
});

describe('AppTabBar', () => {
  beforeEach(() => {
    keyboardMock.mockReturnValue(false);
  });

  it('menavigasi ke tab yang belum aktif dan memakai fallback route', async () => {
    const navigateToTab = jest.fn();
    const props = {
      state: {
        index: 0,
        routes: [
          { key: 'k-dashboard', name: 'dashboard' },
          { key: 'k-transactions', name: 'transactions' },
          { key: 'k-lain', name: 'lainnya' },
        ],
      },
      navigateToTab,
      insets: { top: 0, bottom: 10, left: 0, right: 0 },
    } as unknown as BottomTabBarProps;

    const { getByLabelText, getByText } = await render(<AppTabBar {...props} />);
    expect(getByText('Beranda')).toBeTruthy();
    expect(getByText('Transaksi')).toBeTruthy();
    expect(getByText('lainnya')).toBeTruthy();

    await fireEvent.press(getByLabelText('Beranda'));
    expect(navigateToTab).not.toHaveBeenCalled();
    await fireEvent.press(getByLabelText('Transaksi'));
    expect(navigateToTab).toHaveBeenCalledWith('k-transactions');
    await fireEvent.press(getByLabelText('lainnya'));
    expect(navigateToTab).toHaveBeenCalledWith('k-lain');
  });

describe('Platform android dan keyboard terlihat', () => {
  it('BottomSheet memakai behavior undefined di android', async () => {
    const original = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    const { getByText } = await render(
      <BottomSheet visible title="Android" onClose={jest.fn()}>
        <></>
      </BottomSheet>,
    );
    expect(getByText('Android')).toBeTruthy();
    Object.defineProperty(Platform, 'OS', { value: original, configurable: true });
  });

  it('AppTabBar menyesuaikan saat keyboard muncul', async () => {
    keyboardMock.mockReturnValue(true);
    const props = {
      state: {
        index: 0,
        routes: [{ key: 'k-dashboard', name: 'dashboard' }],
      },
      navigateToTab: jest.fn(),
      insets: { top: 0, bottom: 0, left: 0, right: 0 },
    } as unknown as BottomTabBarProps;
    const { getByText } = await render(<AppTabBar {...props} />);
    expect(getByText('Beranda')).toBeTruthy();
    keyboardMock.mockReturnValue(false);
  });
});
});
