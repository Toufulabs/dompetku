import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import * as SplashScreen from 'expo-splash-screen';
import RootLayout from '@/app/_layout';
import IndexScreen from '@/app/index';
import LoginScreen from '@/app/login';
import AuthCallbackScreen from '@/app/auth/callback';
import NewTransactionScreen from '@/app/transaction/new';
import EditTransactionScreen from '@/app/transaction/[id]';
import { authService } from '@/services/auth.service';
import { useAuthBootstrap, useAuthReady, useCurrentUser, useSignIn, useSignOut } from '@/hooks/use-auth';
import { useIsDarkMode, useThemeMode, useThemeSync } from '@/hooks/use-theme';
import { useTransaction } from '@/hooks/use-transactions';
import { makeTransaction, makeUser } from '../test-utils/fixtures';

const mockRouter = { back: jest.fn(), push: jest.fn(), replace: jest.fn() };
let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  Stack: Object.assign(({ children }: { children?: unknown }) => children ?? null, {
    Screen: () => null,
  }),
  Tabs: Object.assign(({ children }: { children?: unknown }) => children ?? null, {
    Screen: () => null,
  }),
  Redirect: 'Redirect',
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
}));

jest.mock('@/hooks/use-auth', () => ({
  useAuthBootstrap: jest.fn(),
  useAuthReady: jest.fn(),
  useCurrentUser: jest.fn(),
  useSignIn: jest.fn(),
  useSignOut: jest.fn(),
}));

jest.mock('@/hooks/use-theme', () => ({
  useIsDarkMode: jest.fn(() => false),
  useThemeMode: jest.fn(),
  useThemeSync: jest.fn(),
}));

jest.mock('@/hooks/use-transactions', () => ({
  useTransaction: jest.fn(),
}));

jest.mock('@/services/auth.service', () => ({
  authService: {
    getCurrentUser: jest.fn(),
    exchangeCodeForSession: jest.fn(),
  },
}));

jest.mock('@/components/transactions/transaction-form', () => ({
  TransactionForm: 'TransactionForm',
}));

const authReadyMock = useAuthReady as unknown as jest.Mock<(...args: any[]) => any>;
const currentUserMock = useCurrentUser as unknown as jest.Mock<(...args: any[]) => any>;
const signInMock = useSignIn as unknown as jest.Mock<(...args: any[]) => any>;
const signOutMock = useSignOut as unknown as jest.Mock<(...args: any[]) => any>;
const isDarkMock = useIsDarkMode as unknown as jest.Mock<(...args: any[]) => any>;
const themeModeMock = useThemeMode as unknown as jest.Mock<(...args: any[]) => any>;
const transactionMock = useTransaction as unknown as jest.Mock<(...args: any[]) => any>;
const getCurrentUserMock = authService.getCurrentUser as unknown as jest.Mock<(...args: any[]) => any>;
const exchangeMock = authService.exchangeCodeForSession as unknown as jest.Mock<(...args: any[]) => any>;

describe('RootLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authReadyMock.mockReturnValue(true);
    isDarkMock.mockReturnValue(false);
    themeModeMock.mockReturnValue({ themeMode: 'system', setThemeMode: jest.fn() });
    useAuthBootstrap as unknown as jest.Mock<(...args: any[]) => any>;
  });

  it('menyembunyikan splash setelah auth siap', async () => {
    const rafSpy = jest
      .spyOn(globalThis, 'requestAnimationFrame')
      .mockImplementation((callback: (time: number) => void) => {
        callback(0);
        return 1;
      });
    const cancelSpy = jest.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => undefined);
    const { toJSON } = await render(<RootLayout />);
    expect(toJSON()).toBeTruthy();
    expect(SplashScreen.hideAsync).toHaveBeenCalled();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });

  it('tidak menyembunyikan splash saat belum siap dan mode gelap', async () => {
    authReadyMock.mockReturnValue(false);
    isDarkMock.mockReturnValue(true);
    const rafSpy = jest
      .spyOn(globalThis, 'requestAnimationFrame')
      .mockImplementation((callback: (time: number) => void) => {
        callback(0);
        return 1;
      });
    await render(
      <RootLayout />,
    );
    expect(SplashScreen.hideAsync).not.toHaveBeenCalled();
    rafSpy.mockRestore();
  });
});

describe('IndexScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('null saat belum ready, redirect sesuai sesi', async () => {
    authReadyMock.mockReturnValue(false);
    const notReady = await render(<IndexScreen />);
    expect(notReady.toJSON()).toBeNull();

    authReadyMock.mockReturnValue(true);
    currentUserMock.mockReturnValue(makeUser());
    const loggedIn = await render(<IndexScreen />);
    expect(JSON.stringify(loggedIn.toJSON())).toContain('/dashboard');

    currentUserMock.mockReturnValue(null);
    const loggedOut = await render(<IndexScreen />);
    expect(JSON.stringify(loggedOut.toJSON())).toContain('/login');
  });
});

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUserMock.mockReturnValue(null);
    isDarkMock.mockReturnValue(false);
    signInMock.mockReturnValue({ mutate: jest.fn(), isPending: false });
  });

  it('merender fitur dan memulai login', async () => {
    const mutate = jest.fn();
    signInMock.mockReturnValue({ mutate, isPending: false });
    const { getByText } = await render(<LoginScreen />);
    expect(getByText('Masuk dengan Google')).toBeTruthy();
    expect(getByText('Catat pemasukan & pengeluaran harian')).toBeTruthy();
    await fireEvent.press(getByText('Masuk dengan Google'));
    expect(mutate).toHaveBeenCalled();
  });

  it('menampilkan loading dan redirect bila sudah login', async () => {
    signInMock.mockReturnValue({ mutate: jest.fn(), isPending: true });
    isDarkMock.mockReturnValue(true);
    currentUserMock.mockReturnValue(makeUser());
    const { getByText } = await render(<LoginScreen />);
    expect(getByText('Sedang masuk...')).toBeTruthy();
    expect(mockRouter.replace).toHaveBeenCalledWith('/dashboard');
  });
});

describe('AuthCallbackScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    getCurrentUserMock.mockResolvedValue(null);
    exchangeMock.mockResolvedValue(undefined);
  });

  it('menampilkan error dari provider', async () => {
    mockParams = { error_description: 'Akses ditolak' };
    const { getByText, findByText } = await render(<AuthCallbackScreen />);
    expect(getByText('Login gagal')).toBeTruthy();
    expect(await findByText('Akses ditolak')).toBeTruthy();
    await fireEvent.press(getByText('Kembali ke Login'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/login');
  });

  it('redirect ke dashboard bila sesi sudah ada', async () => {
    getCurrentUserMock.mockResolvedValue(makeUser());
    const { getByText } = await render(<AuthCallbackScreen />);
    expect(getByText('Menyelesaikan login...')).toBeTruthy();
    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/dashboard'));
  });

  it('error bila tidak ada kode', async () => {
    const { findByText } = await render(<AuthCallbackScreen />);
    expect(
      await findByText('Tidak ada kode login pada URL callback. Coba masuk lagi dari halaman login.'),
    ).toBeTruthy();
  });

  it('menukar kode lalu redirect', async () => {
    mockParams = { code: 'abc' };
    await render(<AuthCallbackScreen />);
    await waitFor(() => expect(exchangeMock).toHaveBeenCalledWith('abc'));
    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/dashboard'));
  });

  it('menampilkan error saat penukaran kode gagal', async () => {
    mockParams = { code: 'abc' };
    exchangeMock.mockRejectedValue(new Error('Kode kedaluwarsa'));
    const { findByText } = await render(<AuthCallbackScreen />);
    expect(await findByText('Kode kedaluwarsa')).toBeTruthy();
  });
});

describe('Transaction screens', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
  });

  it('NewTransactionScreen merender form dan tombol kembali', async () => {
    const { getByText, getByLabelText, toJSON } = await render(<NewTransactionScreen />);
    expect(getByText('Tambah Transaksi')).toBeTruthy();
    expect(JSON.stringify(toJSON())).toContain('TransactionForm');
    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('EditTransactionScreen menampilkan loading', async () => {
    mockParams = { id: 'tx-1' };
    transactionMock.mockReturnValue({
      isLoading: true,
      isError: false,
      data: undefined,
      refetch: jest.fn(),
    });
    const { getByText } = await render(<EditTransactionScreen />);
    expect(transactionMock).toHaveBeenCalledWith('tx-1');
    expect(getByText('Memuat transaksi...')).toBeTruthy();
  });

  it('EditTransactionScreen menampilkan error dan refetch', async () => {
    const refetch = jest.fn(async () => undefined);
    mockParams = { id: 'tx-1' };
    transactionMock.mockReturnValue({ isLoading: false, isError: true, data: undefined, refetch });
    const { getByText } = await render(<EditTransactionScreen />);
    expect(getByText('Transaksi tidak ditemukan atau gagal dimuat.')).toBeTruthy();
    await fireEvent.press(getByText('Coba Lagi'));
    expect(refetch).toHaveBeenCalled();
  });

  it('EditTransactionScreen menampilkan form dengan data', async () => {
    mockParams = { id: 'tx-1' };
    transactionMock.mockReturnValue({
      isLoading: false,
      isError: false,
      data: makeTransaction(),
      refetch: jest.fn(),
    });
    const { getByText, toJSON } = await render(<EditTransactionScreen />);
    expect(getByText('Edit Transaksi')).toBeTruthy();
    expect(JSON.stringify(toJSON())).toContain('TransactionForm');
  });

  it('EditTransactionScreen tanpa id memanggil hook dengan null', async () => {
    transactionMock.mockReturnValue({ isLoading: false, isError: false, data: null, refetch: jest.fn() });
    await render(<EditTransactionScreen />);
    expect(transactionMock).toHaveBeenCalledWith(null);
  });
});

describe('AuthCallback unmount dan tombol kembali edit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    getCurrentUserMock.mockResolvedValue(null);
    exchangeMock.mockResolvedValue(undefined);
  });

  it('mengabaikan hasil setelah unmount saat tanpa kode', async () => {
    let resolveUser: (value: unknown) => void = () => undefined;
    getCurrentUserMock.mockReturnValue(
      new Promise((resolve) => {
        resolveUser = resolve;
      }),
    );
    const { unmount } = await render(<AuthCallbackScreen />);
    await unmount();
    await act(async () => {
      resolveUser(null);
    });
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('mengabaikan error penukaran kode setelah unmount', async () => {
    mockParams = { code: 'abc' };
    let rejectExchange: (reason?: unknown) => void = () => undefined;
    exchangeMock.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectExchange = reject;
      }),
    );
    const { unmount } = await render(<AuthCallbackScreen />);
    await unmount();
    await act(async () => {
      rejectExchange(new Error('gagal'));
    });
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('EditTransactionScreen memanggil router.back dari header', async () => {
    mockParams = { id: 'tx-1' };
    transactionMock.mockReturnValue({
      isLoading: false,
      isError: false,
      data: makeTransaction(),
      refetch: jest.fn(),
    });
    const { getByLabelText } = await render(<EditTransactionScreen />);
    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
