import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import CategoriesScreen from '@/app/(tabs)/categories';
import DashboardScreen from '@/app/(tabs)/dashboard';
import SettingsScreen from '@/app/(tabs)/settings';
import TransactionsScreen from '@/app/(tabs)/transactions';
import TabsLayout from '@/app/(tabs)/_layout';
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from '@/hooks/use-categories';
import { useCreatePeriod, useDeletePeriod, usePeriods, useUpdatePeriod } from '@/hooks/use-periods';
import { useActivePeriod, useMonthlySummary, useTotalSummary } from '@/hooks/use-summary';
import { useInfiniteTransactions, useTransactions } from '@/hooks/use-transactions';
import { useCurrentUser, useAuthReady, useSignOut } from '@/hooks/use-auth';
import { useIsDarkMode, useThemeMode } from '@/hooks/use-theme';
import { APP_VERSION } from '@/lib/app-info';
import { confirm } from '@/stores/confirm-store';
import {
  makeCategory,
  makePeriod,
  makeSummary,
  makeTransaction,
  makeUser,
} from '../test-utils/fixtures';

const mockRouter = { back: jest.fn(), push: jest.fn(), replace: jest.fn() };

let mockTabBar: ((props: unknown) => unknown) | null = null;

jest.mock('expo-router', () => {
  const Tabs = ({
    children,
    tabBar,
  }: {
    children?: unknown;
    tabBar?: (props: unknown) => unknown;
  }) => {
    mockTabBar = tabBar ?? null;
    return children ?? null;
  };
  Tabs.Screen = 'TabsScreen';
  return { Redirect: 'Redirect', Tabs, useRouter: () => mockRouter };
});

jest.mock('@/hooks/use-auth', () => ({
  useAuthReady: jest.fn(),
  useCurrentUser: jest.fn(),
  useSignOut: jest.fn(),
}));

jest.mock('@/hooks/use-theme', () => ({
  useIsDarkMode: jest.fn(() => false),
  useThemeMode: jest.fn(),
}));

jest.mock('@/hooks/use-categories', () => ({
  useCategories: jest.fn(),
  useCreateCategory: jest.fn(),
  useUpdateCategory: jest.fn(),
  useDeleteCategory: jest.fn(),
}));

jest.mock('@/hooks/use-periods', () => ({
  usePeriods: jest.fn(),
  useCreatePeriod: jest.fn(),
  useUpdatePeriod: jest.fn(),
  useDeletePeriod: jest.fn(),
}));

jest.mock('@/hooks/use-summary', () => ({
  useActivePeriod: jest.fn(),
  useMonthlySummary: jest.fn(),
  useTotalSummary: jest.fn(),
}));

jest.mock('@/hooks/use-transactions', () => ({
  useTransactions: jest.fn(),
  useInfiniteTransactions: jest.fn(),
}));

jest.mock('@/stores/confirm-store', () => ({ confirm: jest.fn() }));

const categoriesMock = useCategories as unknown as jest.Mock<(...args: any[]) => any>;
const createCategoryMock = useCreateCategory as unknown as jest.Mock<(...args: any[]) => any>;
const updateCategoryMock = useUpdateCategory as unknown as jest.Mock<(...args: any[]) => any>;
const deleteCategoryMock = useDeleteCategory as unknown as jest.Mock<(...args: any[]) => any>;
const periodsMock = usePeriods as unknown as jest.Mock<(...args: any[]) => any>;
const createPeriodMock = useCreatePeriod as unknown as jest.Mock<(...args: any[]) => any>;
const updatePeriodMock = useUpdatePeriod as unknown as jest.Mock<(...args: any[]) => any>;
const deletePeriodMock = useDeletePeriod as unknown as jest.Mock<(...args: any[]) => any>;
const activePeriodMock = useActivePeriod as unknown as jest.Mock<(...args: any[]) => any>;
const monthlySummaryMock = useMonthlySummary as unknown as jest.Mock<(...args: any[]) => any>;
const totalSummaryMock = useTotalSummary as unknown as jest.Mock<(...args: any[]) => any>;
const transactionsMock = useTransactions as unknown as jest.Mock<(...args: any[]) => any>;
const infiniteTransactionsMock = useInfiniteTransactions as unknown as jest.Mock<(...args: any[]) => any>;
const currentUserMock = useCurrentUser as unknown as jest.Mock<(...args: any[]) => any>;
const authReadyMock = useAuthReady as unknown as jest.Mock<(...args: any[]) => any>;
const signOutMock = useSignOut as unknown as jest.Mock<(...args: any[]) => any>;
const themeModeMock = useThemeMode as unknown as jest.Mock<(...args: any[]) => any>;
const isDarkMock = useIsDarkMode as unknown as jest.Mock<(...args: any[]) => any>;
const confirmMock = confirm as unknown as {
  mockResolvedValue: (value: unknown) => void;
  mockResolvedValueOnce: (value: unknown) => void;
};

const user = makeUser();
const food = makeCategory();
const period1 = makePeriod();
const period2 = makePeriod({ id: 'period-2', name: 'Periode 2', sortOrder: 2 });
const transaction = makeTransaction();
const summary = makeSummary();

const queryState = (data: unknown, extra: Record<string, unknown> = {}) => ({
  data,
  isLoading: false,
  isError: false,
  isRefetching: false,
  refetch: jest.fn(async () => undefined),
  ...extra,
});

const infiniteState = (items: unknown, extra: Record<string, unknown> = {}) => ({
  data:
    items === undefined
      ? undefined
      : { pages: [{ items: items ?? [], nextOffset: null, hasMore: false }] },
  isLoading: false,
  isError: false,
  isRefetching: false,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: jest.fn(async () => undefined),
  refetch: jest.fn(async () => undefined),
  ...extra,
});

describe('TabsLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isDarkMock.mockReturnValue(false);
    authReadyMock.mockReturnValue(true);
    currentUserMock.mockReturnValue(user);
  });

  it('null saat belum ready dan redirect saat belum login', async () => {
    authReadyMock.mockReturnValue(false);
    const first = await render(<TabsLayout />);
    expect(first.toJSON()).toBeNull();

    authReadyMock.mockReturnValue(true);
    currentUserMock.mockReturnValue(null);
    const second = await render(<TabsLayout />);
    expect(JSON.stringify(second.toJSON())).toContain('/login');
  });

  it('merender Tabs saat user login dan tabBar kustom', async () => {
    isDarkMock.mockReturnValue(true);
    const { toJSON } = await render(<TabsLayout />);
    expect(JSON.stringify(toJSON())).toContain('Tabs');
    expect(mockTabBar).not.toBeNull();
    const bar = mockTabBar!({
      state: { index: 0, routes: [] },
      navigateToTab: () => undefined,
      insets: { top: 0, bottom: 0, left: 0, right: 0 },
    });
    const rendered = await render(bar as never);
    expect(rendered.toJSON()).toBeTruthy();

    isDarkMock.mockReturnValue(false);
    const light = await render(<TabsLayout />);
    expect(JSON.stringify(light.toJSON())).toContain('Tabs');
  });
});

describe('DashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUserMock.mockReturnValue(user);
    activePeriodMock.mockReturnValue({
      periods: [period1, period2],
      activePeriod: period1,
      setPeriodId: jest.fn(),
      isLoading: false,
      isError: false,
      refetch: jest.fn(async () => undefined),
    });
    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: false,
      isError: false,
      refetch: jest.fn(async () => undefined),
    });
    totalSummaryMock.mockReturnValue({
      summary: makeSummary({ remainingBalance: 900000 }),
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    transactionsMock.mockReturnValue(queryState([transaction]));
    categoriesMock.mockReturnValue(queryState([food]));
  });

  it('merender ringkasan lengkap dan aksi navigasi', async () => {
    const setPeriodId = jest.fn();
    activePeriodMock.mockReturnValue({
      periods: [period1, period2],
      activePeriod: period1,
      setPeriodId,
      isLoading: false,
      isError: false,
      refetch: jest.fn(async () => undefined),
    });
    const { getByText, getByLabelText } = await render(<DashboardScreen />);

    expect(getByText('Halo, Wildan')).toBeTruthy();
    expect(getByText('Periode 1')).toBeTruthy();
    expect(getByText('Rp600.000')).toBeTruthy();
    expect(getByText('Rp900.000')).toBeTruthy();
    expect(getByText('Makan siang')).toBeTruthy();

    await fireEvent.press(getByText('Periode 2'));
    expect(setPeriodId).toHaveBeenCalledWith('period-2');

    await fireEvent.press(getByLabelText('Tambah transaksi'));
    expect(mockRouter.push).toHaveBeenCalledWith('/transaction/new');

    await fireEvent.press(getByText('Lihat semua transaksi'));
    expect(mockRouter.push).toHaveBeenCalledWith('/transactions');

    await fireEvent.press(getByText('Makan siang'));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/transaction/[id]',
      params: { id: 'tx-1' },
    });
  });

  it('merender skeleton saat loading', async () => {
    activePeriodMock.mockReturnValue({
      periods: [],
      activePeriod: null,
      setPeriodId: jest.fn(),
      isLoading: true,
      isError: false,
      refetch: jest.fn(),
    });
    transactionsMock.mockReturnValue(queryState(undefined, { isLoading: true }));
    const { getByText, queryByText } = await render(<DashboardScreen />);
    expect(getByText('Dompetku')).toBeTruthy();
    expect(queryByText('Halo, Wildan')).toBeNull();
    expect(monthlySummaryMock).toHaveBeenCalledWith(null);
  });

  it('merender error state dan memanggil refetch', async () => {
    const refetchPeriod = jest.fn(async () => undefined);
    const refetchSummary = jest.fn(async () => undefined);
    activePeriodMock.mockReturnValue({
      periods: [],
      activePeriod: null,
      setPeriodId: jest.fn(),
      isLoading: false,
      isError: true,
      refetch: refetchPeriod,
    });
    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: false,
      isError: false,
      refetch: refetchSummary,
    });
    const { getByText } = await render(<DashboardScreen />);
    expect(getByText('Gagal memuat ringkasan. Periksa koneksi internet Anda.')).toBeTruthy();
    await fireEvent.press(getByText('Coba Lagi'));
    expect(refetchPeriod).toHaveBeenCalled();
    expect(refetchSummary).toHaveBeenCalled();
  });

  it('menangani summary error, skeleton parsial, dan total error', async () => {
    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: true,
      isError: true,
      refetch: jest.fn(),
    });
    const first = await render(<DashboardScreen />);
    expect(first.getByText('Gagal memuat ringkasan. Periksa koneksi internet Anda.')).toBeTruthy();

    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    totalSummaryMock.mockReturnValue({
      summary: makeSummary(),
      isLoading: true,
      isError: true,
      refetch: jest.fn(),
    });
    transactionsMock.mockReturnValue(queryState([transaction], { isLoading: true }));
    const second = await render(<DashboardScreen />);
    expect(second.getByText('Halo, Wildan')).toBeTruthy();

    transactionsMock.mockReturnValue(queryState([transaction]));
    categoriesMock.mockReturnValue(queryState([food], { isLoading: true }));
    const third = await render(<DashboardScreen />);
    expect(third.getByText('Halo, Wildan')).toBeTruthy();
  });

  it('menangani user tanpa nama', async () => {
    currentUserMock.mockReturnValue(null);
    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: true,
      isError: false,
      refetch: jest.fn(),
    });
    const { getByText, getByTestId } = await render(<DashboardScreen />);
    expect(getByText('Halo, Pengguna')).toBeTruthy();
    expect(getByTestId('dashboard-avatar-fallback')).toBeTruthy();
  });

  it('menampilkan avatar profil bulat pengguna', async () => {
    currentUserMock.mockReturnValue(makeUser({ avatarUrl: 'https://avatar.test/u.png' }));
    const { getByTestId, queryByTestId } = await render(<DashboardScreen />);
    expect(getByTestId('dashboard-avatar')).toBeTruthy();
    expect(queryByTestId('dashboard-avatar-fallback')).toBeNull();
  });
});

describe('TransactionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    periodsMock.mockReturnValue(queryState([period1, period2]));
    categoriesMock.mockReturnValue(queryState([food]));
    infiniteTransactionsMock.mockReturnValue(infiniteState([transaction]));
  });

  it('merender daftar, total, urutan, dan navigasi detail', async () => {
    const { getByText, getAllByText, getByLabelText } = await render(<TransactionsScreen />);
    expect(getAllByText('Transaksi').length).toBeGreaterThan(0);
    expect(getByText('1 transaksi · -Rp25.000')).toBeTruthy();
    expect(getByText('Makan siang')).toBeTruthy();
    expect(infiniteTransactionsMock).toHaveBeenCalledWith({
      periodId: null,
      categoryId: null,
      type: null,
      search: '',
      ascending: false,
    });

    await fireEvent.press(getByText('Makan siang'));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/transaction/[id]',
      params: { id: 'tx-1' },
    });

    await fireEvent.press(getByLabelText('Urutkan tanggal'));
    expect(infiniteTransactionsMock).toHaveBeenLastCalledWith(expect.objectContaining({ ascending: true }));

    await fireEvent.press(getByLabelText('Tambah transaksi'));
    expect(mockRouter.push).toHaveBeenCalledWith('/transaction/new');
  });

  it('mencari dengan debounce dan membersihkan pencarian', async () => {
    jest.useFakeTimers();
    const { getByPlaceholderText, getByLabelText, queryByLabelText } = await render(
      <TransactionsScreen />,
    );
    expect(queryByLabelText('Bersihkan pencarian')).toBeNull();
    await fireEvent.changeText(getByPlaceholderText('Cari deskripsi transaksi...'), 'kopi');

    await fireEvent.press(getByLabelText('Bersihkan pencarian'));
    expect(getByPlaceholderText('Cari deskripsi transaksi...').props.value).toBe('');
    jest.useRealTimers();
  });

  it('menerapkan filter periode, kategori, dan tipe', async () => {
    const { getByText, getAllByText } = await render(<TransactionsScreen />);

    await fireEvent.press(getByText('Periode'));
    await fireEvent.press(getByText('Periode 1'));
    expect(infiniteTransactionsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ periodId: 'period-1' }),
    );
    expect(getAllByText('Periode 1').length).toBeGreaterThan(0);

    await fireEvent.press(getByText('Kategori'));
    await fireEvent.press(getByText('Makanan'));
    expect(infiniteTransactionsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ categoryId: 'cat-1' }),
    );

    await fireEvent.press(getByText('Tipe'));
    const incomeOptions = getAllByText('Pemasukan');
    await fireEvent.press(incomeOptions[incomeOptions.length - 1]);
    expect(infiniteTransactionsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'income' }),
    );

    await waitFor(() => expect(getAllByText('Pemasukan')).toHaveLength(1));
    await fireEvent.press(getByText('Pemasukan'));
    await fireEvent.press(getByText('Semua Tipe'));
    expect(infiniteTransactionsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: null }),
    );
  });

  it('menampilkan loading, error, dan kosong', async () => {
    infiniteTransactionsMock.mockReturnValue(infiniteState(undefined, { isLoading: true }));
    const loading = await render(<TransactionsScreen />);
    expect(loading.getByText('Memuat transaksi...')).toBeTruthy();

    const refetch = jest.fn(async () => undefined);
    infiniteTransactionsMock.mockReturnValue(infiniteState(undefined, { isError: true, refetch }));
    const error = await render(<TransactionsScreen />);
    expect(error.getByText('Gagal memuat transaksi. Periksa koneksi internet Anda.')).toBeTruthy();
    await fireEvent.press(error.getByText('Coba Lagi'));
    expect(refetch).toHaveBeenCalled();

    infiniteTransactionsMock.mockReturnValue(infiniteState([]));
    const empty = await render(<TransactionsScreen />);
    expect(empty.getByText('Belum ada transaksi')).toBeTruthy();
  });

  it('memuat halaman berikutnya saat scroll mendekati akhir', async () => {
    const triggerScroll = async (node: { props: Record<string, any> }) => {
      await act(async () => {
        node.props.onLayout({ nativeEvent: { layout: { height: 100, width: 100 } } });
        node.props.onContentSizeChange(100, 1000);
        node.props.onScroll({
          nativeEvent: {
            contentOffset: { y: 950 },
            contentSize: { height: 1000, width: 100 },
            layoutMeasurement: { height: 100, width: 100 },
          },
        });
      });
    };

    const fetchNextPage = jest.fn(async () => undefined);
    infiniteTransactionsMock.mockReturnValue(
      infiniteState([transaction], { hasNextPage: true, fetchNextPage }),
    );
    const first = await render(<TransactionsScreen />);
    await triggerScroll(first.getByTestId('transactions-list'));
    expect(fetchNextPage).toHaveBeenCalled();

    const fetchWhileLoading = jest.fn(async () => undefined);
    infiniteTransactionsMock.mockReturnValue(
      infiniteState([transaction], {
        hasNextPage: true,
        isFetchingNextPage: true,
        fetchNextPage: fetchWhileLoading,
      }),
    );
    const second = await render(<TransactionsScreen />);
    await triggerScroll(second.getByTestId('transactions-list'));
    expect(fetchWhileLoading).not.toHaveBeenCalled();

    infiniteTransactionsMock.mockReturnValue(infiniteState([transaction]));
    const third = await render(<TransactionsScreen />);
    await triggerScroll(third.getByTestId('transactions-list'));
    expect(third.getByText('Makan siang')).toBeTruthy();
  });
});

describe('CategoriesScreen', () => {
  const mutate = () => ({
    mutateAsync: jest.fn<(input: unknown) => unknown>(),
    isPending: false,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    categoriesMock.mockReturnValue(queryState([food]));
    periodsMock.mockReturnValue(queryState([period1]));
    deleteCategoryMock.mockReturnValue(mutate());
    deletePeriodMock.mockReturnValue(mutate());
    confirmMock.mockResolvedValue(true);
  });

  it('merender daftar kategori dan state loading/error/kosong', async () => {
    const { getByText } = await render(<CategoriesScreen />);
    expect(getByText('Kelola Data')).toBeTruthy();
    expect(getByText('Makanan')).toBeTruthy();
    expect(getByText('Kategori bawaan sistem hanya bisa diubah namanya. Kategori milik Anda bisa dihapus selama belum dipakai transaksi.')).toBeTruthy();

    categoriesMock.mockReturnValue(queryState([], { isLoading: true }));
    const loading = await render(<CategoriesScreen />);
    expect(loading.getByText('Kelola Data')).toBeTruthy();

    const refetch = jest.fn(async () => undefined);
    categoriesMock.mockReturnValue(queryState([], { isError: true, refetch }));
    const error = await render(<CategoriesScreen />);
    await fireEvent.press(error.getByText('Coba Lagi'));
    expect(refetch).toHaveBeenCalled();

    categoriesMock.mockReturnValue(queryState([]));
    const empty = await render(<CategoriesScreen />);
    expect(empty.getByText('Belum ada kategori')).toBeTruthy();
  });

  it('mengarahkan ke layar tambah/edit kategori dan periode', async () => {
    const { getByText, getByLabelText } = await render(<CategoriesScreen />);

    await fireEvent.press(getByLabelText('Tambah kategori'));
    expect(mockRouter.push).toHaveBeenCalledWith('/category/new');

    await fireEvent.press(getByLabelText('Edit Makanan'));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/category/[id]',
      params: { id: 'cat-1' },
    });

    await fireEvent.press(getByText('Periode'));
    expect(getByText('Periode 1')).toBeTruthy();
    expect(getByText('Urutan periode menentukan posisi pada pilihan transaksi dan dashboard.')).toBeTruthy();

    await fireEvent.press(getByLabelText('Tambah periode'));
    expect(mockRouter.push).toHaveBeenCalledWith('/period/new');

    await fireEvent.press(getByLabelText('Edit Periode 1'));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/period/[id]',
      params: { id: 'period-1' },
    });
  });

  it('menghapus kategori dan periode dengan konfirmasi', async () => {
    const deleteCategoryMutate = jest.fn<(id: string) => unknown>();
    const deletePeriodMutate = jest.fn<(id: string) => unknown>();
    deleteCategoryMock.mockReturnValue({ mutateAsync: deleteCategoryMutate, isPending: false });
    deletePeriodMock.mockReturnValue({ mutateAsync: deletePeriodMutate, isPending: false });
    const { getByText, getByLabelText } = await render(<CategoriesScreen />);

    confirmMock.mockResolvedValueOnce(false);
    await fireEvent.press(getByLabelText('Hapus Makanan'));
    expect(deleteCategoryMutate).not.toHaveBeenCalled();

    confirmMock.mockResolvedValueOnce(true);
    await fireEvent.press(getByLabelText('Hapus Makanan'));
    await waitFor(() => expect(deleteCategoryMutate).toHaveBeenCalledWith('cat-1'));

    deleteCategoryMock.mockReturnValue({
      mutateAsync: jest.fn(async () => {
        throw new Error('gagal');
      }),
      isPending: false,
    });
    confirmMock.mockResolvedValueOnce(true);
    await fireEvent.press(getByLabelText('Hapus Makanan'));

    await fireEvent.press(getByText('Periode'));
    confirmMock.mockResolvedValueOnce(true);
    await fireEvent.press(getByLabelText('Hapus Periode 1'));
    await waitFor(() => expect(deletePeriodMutate).toHaveBeenCalledWith('period-1'));

    deletePeriodMock.mockReturnValue({
      mutateAsync: jest.fn(async () => {
        throw new Error('gagal');
      }),
      isPending: false,
    });
    confirmMock.mockResolvedValueOnce(true);
    await fireEvent.press(getByLabelText('Hapus Periode 1'));
    await fireEvent.press(getByLabelText('Hapus Periode 1'));
  });

  it('menampilkan state periode loading/error/kosong', async () => {
    const { getByText } = await render(<CategoriesScreen />);
    await fireEvent.press(getByText('Periode'));

    periodsMock.mockReturnValue(queryState([], { isLoading: true }));
    await render(<CategoriesScreen />);

    const refetch = jest.fn(async () => undefined);
    periodsMock.mockReturnValue(queryState([], { isError: true, refetch }));
    const { getByText: getText2 } = await render(<CategoriesScreen />);
    await fireEvent.press(getText2('Periode'));
    await fireEvent.press(getText2('Coba Lagi'));
    expect(refetch).toHaveBeenCalled();

    periodsMock.mockReturnValue(queryState([]));
    const empty = await render(<CategoriesScreen />);
    await fireEvent.press(empty.getByText('Periode'));
    expect(empty.getByText('Belum ada periode')).toBeTruthy();
  });
});

describe('SettingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUserMock.mockReturnValue(user);
    themeModeMock.mockReturnValue({ themeMode: 'system', setThemeMode: jest.fn() });
    signOutMock.mockReturnValue({ mutate: jest.fn(), isPending: false });
    confirmMock.mockResolvedValue(true);
  });

  it('merender profil, versi, tema, dan keluar', async () => {
    const setThemeMode = jest.fn();
    const mutate = jest.fn();
    themeModeMock.mockReturnValue({ themeMode: 'system', setThemeMode });
    signOutMock.mockReturnValue({ mutate, isPending: false });
    currentUserMock.mockReturnValue(makeUser({ avatarUrl: 'https://avatar.test/a.png' }));
    const { getByText, getByLabelText } = await render(<SettingsScreen />);

    expect(getByText('Wildan Fathir')).toBeTruthy();
    expect(getByText('wildan@example.com')).toBeTruthy();
    expect(getByText(APP_VERSION)).toBeTruthy();
    expect(getByText('Login Google')).toBeTruthy();

    await fireEvent.press(getByLabelText('Ubah profil'));
    expect(mockRouter.push).toHaveBeenCalledWith('/profile');

    await fireEvent.press(getByText('Gelap'));
    expect(setThemeMode).toHaveBeenCalledWith('dark');

    await fireEvent.press(getByText('Keluar'));
    await waitFor(() => expect(mutate).toHaveBeenCalled());
  });

  it('merender fallback tanpa user dan membatalkan keluar', async () => {
    currentUserMock.mockReturnValue(null);
    confirmMock.mockResolvedValue(false);
    const mutate = jest.fn();
    signOutMock.mockReturnValue({ mutate, isPending: false });
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('Pengguna Dompetku')).toBeTruthy();
    expect(getByText('Belum masuk dengan Google')).toBeTruthy();
    expect(getByText('D')).toBeTruthy();

    await fireEvent.press(getByText('Keluar'));
    await waitFor(() => expect(confirmMock).toHaveBeenCalled());
    expect(mutate).not.toHaveBeenCalled();
  });

  it('menangani email kosong dan avatar null', async () => {
    currentUserMock.mockReturnValue(makeUser({ avatarUrl: null, email: '' }));
    const { getByText } = await render(<SettingsScreen />);
    expect(getByText('Belum masuk dengan Google')).toBeTruthy();
    expect(getByText('W')).toBeTruthy();
  });

describe('Refresh dan penutupan sheet', () => {
  const mutate = () => ({
    mutateAsync: jest.fn<(input: unknown) => unknown>(),
    isPending: false,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    categoriesMock.mockReturnValue(queryState([food]));
    periodsMock.mockReturnValue(queryState([period1]));
    createCategoryMock.mockReturnValue(mutate());
    updateCategoryMock.mockReturnValue(mutate());
    deleteCategoryMock.mockReturnValue(mutate());
    createPeriodMock.mockReturnValue(mutate());
    updatePeriodMock.mockReturnValue(mutate());
    deletePeriodMock.mockReturnValue(mutate());
  });

  it('CategoriesScreen menjalankan refresh', async () => {
    const { container } = await render(<CategoriesScreen />);
    const refreshProps = container.queryAll(
      (node) => Boolean(node.props.refreshControl?.props?.onRefresh),
    );
    expect(refreshProps.length).toBeGreaterThan(0);
    await act(async () => {
      refreshProps.forEach((node) => node.props.refreshControl.props.onRefresh());
    });
  });

  it('TransactionsScreen merender pemisah dan memanggil refresh', async () => {
    periodsMock.mockReturnValue(queryState([period1]));
    categoriesMock.mockReturnValue(queryState([food]));
    infiniteTransactionsMock.mockReturnValue(
      infiniteState([transaction, makeTransaction({ id: 'tx-2', description: 'Kopi' })]),
    );
    const { container, getByText } = await render(<TransactionsScreen />);
    expect(getByText('Kopi')).toBeTruthy();
    const refreshNodes = container.queryAll(
      (node) => Boolean(node.props.refreshControl?.props?.onRefresh),
    );
    expect(refreshNodes.length).toBeGreaterThan(0);
    await act(async () => {
      refreshNodes.forEach((node) => node.props.refreshControl.props.onRefresh());
    });
    expect(infiniteTransactionsMock).toHaveBeenCalled();
  });
});
});

describe('DashboardScreen refresh', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUserMock.mockReturnValue(user);
    activePeriodMock.mockReturnValue({
      periods: [period1],
      activePeriod: period1,
      setPeriodId: jest.fn(),
      isLoading: false,
      isError: false,
      refetch: jest.fn(async () => undefined),
    });
    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: false,
      isError: false,
      refetch: jest.fn(async () => undefined),
    });
    totalSummaryMock.mockReturnValue({
      summary: makeSummary(),
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    transactionsMock.mockReturnValue(queryState([transaction]));
    categoriesMock.mockReturnValue(queryState([food]));
  });

  it('memanggil semua refetch saat pull to refresh', async () => {
    const refetchPeriod = jest.fn(async () => undefined);
    const refetchTransactions = jest.fn(async () => undefined);
    const refetchCategories = jest.fn(async () => undefined);
    const refetchTotal = jest.fn();
    activePeriodMock.mockReturnValue({
      periods: [period1],
      activePeriod: period1,
      setPeriodId: jest.fn(),
      isLoading: false,
      isError: false,
      refetch: refetchPeriod,
    });
    transactionsMock.mockReturnValue(queryState([transaction], { refetch: refetchTransactions }));
    categoriesMock.mockReturnValue(queryState([food], { refetch: refetchCategories }));
    totalSummaryMock.mockReturnValue({
      summary: makeSummary(),
      isLoading: false,
      isError: false,
      refetch: refetchTotal,
    });
    const { container } = await render(<DashboardScreen />);
    const refreshNodes = container.queryAll(
      (node) => Boolean(node.props.refreshControl?.props?.onRefresh),
    );
    expect(refreshNodes.length).toBeGreaterThan(0);
    await act(async () => {
      refreshNodes.forEach((node) => node.props.refreshControl.props.onRefresh());
    });
    expect(refetchPeriod).toHaveBeenCalled();
    expect(refetchTransactions).toHaveBeenCalled();
    expect(refetchCategories).toHaveBeenCalled();
    expect(refetchTotal).toHaveBeenCalled();
  });
});

describe('Cabang tambahan tampilan tab', () => {
  const mutate = () => ({
    mutateAsync: jest.fn<(input: unknown) => unknown>(),
    isPending: false,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    createCategoryMock.mockReturnValue(mutate());
    updateCategoryMock.mockReturnValue(mutate());
    deleteCategoryMock.mockReturnValue(mutate());
    createPeriodMock.mockReturnValue(mutate());
    updatePeriodMock.mockReturnValue(mutate());
    deletePeriodMock.mockReturnValue(mutate());
  });

  it('CategoriesScreen loading periode dan data undefined', async () => {
    categoriesMock.mockReturnValue(queryState(undefined, { isLoading: true }));
    periodsMock.mockReturnValue(queryState(undefined, { isLoading: true }));
    const { getByText } = await render(<CategoriesScreen />);
    await fireEvent.press(getByText('Periode'));
    expect(getByText('Kelola Data')).toBeTruthy();

    categoriesMock.mockReturnValue(queryState(undefined));
    periodsMock.mockReturnValue(queryState(undefined));
    const second = await render(<CategoriesScreen />);
    expect(second.getByText('Belum ada kategori')).toBeTruthy();
  });

  it('CategoriesScreen membatalkan hapus periode', async () => {
    categoriesMock.mockReturnValue(queryState([food]));
    periodsMock.mockReturnValue(queryState([period1]));
    const deleteMutate = jest.fn<(id: string) => unknown>();
    deletePeriodMock.mockReturnValue({ mutateAsync: deleteMutate, isPending: false });
    confirmMock.mockResolvedValueOnce(false);
    const { getByText, getByLabelText } = await render(<CategoriesScreen />);
    await fireEvent.press(getByText('Periode'));
    await fireEvent.press(getByLabelText('Hapus Periode 1'));
    expect(deleteMutate).not.toHaveBeenCalled();
  });

  it('TransactionsScreen debounce berjalan dan data pendukung undefined', async () => {
    jest.useFakeTimers();
    periodsMock.mockReturnValue(queryState(undefined));
    categoriesMock.mockReturnValue(queryState(undefined));
    const items = [
      makeTransaction({ id: 't1', categoryId: null, type: 'income', amount: 50000 }),
      makeTransaction({ id: 't2', categoryId: 'cat-1' }),
    ];
    infiniteTransactionsMock.mockReturnValue(infiniteState(items));
    const { getByPlaceholderText, getByText } = await render(<TransactionsScreen />);
    await fireEvent.changeText(getByPlaceholderText('Cari deskripsi transaksi...'), 'kopi');
    await act(async () => {
      jest.advanceTimersByTime(400);
    });
    expect(infiniteTransactionsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'kopi' }),
    );
    expect(getByText('2 transaksi · Rp25.000')).toBeTruthy();
    jest.useRealTimers();
  });

  it('DashboardScreen tanpa periode aktif dan data kategori undefined', async () => {
    currentUserMock.mockReturnValue(user);
    activePeriodMock.mockReturnValue({
      periods: [],
      activePeriod: null,
      setPeriodId: jest.fn(),
      isLoading: false,
      isError: false,
      refetch: jest.fn(async () => undefined),
    });
    monthlySummaryMock.mockReturnValue({
      summary,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    totalSummaryMock.mockReturnValue({
      summary,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    transactionsMock.mockReturnValue(queryState([]));
    categoriesMock.mockReturnValue(queryState(undefined));
    const { getByText } = await render(<DashboardScreen />);
    expect(getByText('Halo, Wildan')).toBeTruthy();
  });
});
