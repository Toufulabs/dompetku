import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import EditCategoryScreen from '@/app/category/[id]';
import NewCategoryScreen from '@/app/category/new';
import EditPeriodScreen from '@/app/period/[id]';
import NewPeriodScreen from '@/app/period/new';
import { useCategories, useCreateCategory, useUpdateCategory } from '@/hooks/use-categories';
import { useCreatePeriod, usePeriods, useUpdatePeriod } from '@/hooks/use-periods';
import { makeCategory, makePeriod } from '../test-utils/fixtures';

const mockRouter = { back: jest.fn(), push: jest.fn(), replace: jest.fn() };
let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
  useRouter: () => mockRouter,
}));

jest.mock('@/hooks/use-categories', () => ({
  useCategories: jest.fn(),
  useCreateCategory: jest.fn(),
  useUpdateCategory: jest.fn(),
}));

jest.mock('@/hooks/use-periods', () => ({
  usePeriods: jest.fn(),
  useCreatePeriod: jest.fn(),
  useUpdatePeriod: jest.fn(),
}));

const categoriesMock = useCategories as unknown as jest.Mock;
const createCategoryMock = useCreateCategory as unknown as jest.Mock;
const updateCategoryMock = useUpdateCategory as unknown as jest.Mock;
const periodsMock = usePeriods as unknown as jest.Mock;
const createPeriodMock = useCreatePeriod as unknown as jest.Mock;
const updatePeriodMock = useUpdatePeriod as unknown as jest.Mock;

const category = makeCategory();
const period1 = makePeriod();

const queryState = (data: unknown, extra: Record<string, unknown> = {}) => ({
  data,
  isLoading: false,
  isError: false,
  refetch: jest.fn(async () => undefined),
  ...extra,
});

describe('Category screens', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    createCategoryMock.mockReturnValue({
      mutateAsync: jest.fn<(input: unknown) => unknown>(),
      isPending: false,
    });
    updateCategoryMock.mockReturnValue({
      mutateAsync: jest.fn<(input: unknown) => unknown>(),
      isPending: false,
    });
    categoriesMock.mockReturnValue(queryState([category]));
  });

  it('NewCategoryScreen menyimpan kategori lalu kembali', async () => {
    const mutate = jest.fn<(input: unknown) => unknown>();
    createCategoryMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    const { getByText, getByPlaceholderText, getByLabelText } = await render(
      <NewCategoryScreen />,
    );
    expect(getByText('Kategori Baru')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Contoh: Kopi'), 'Kopi');
    await fireEvent.press(getByText('Tambah Kategori'));
    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Kopi', type: 'expense' }),
    );
    expect(mockRouter.back).toHaveBeenCalled();

    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalledTimes(2);
  });

  it('NewCategoryScreen tetap di form saat gagal', async () => {
    const mutate = jest.fn(async () => {
      throw new Error('gagal');
    });
    createCategoryMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    const { getByText, getByPlaceholderText } = await render(<NewCategoryScreen />);
    await fireEvent.changeText(getByPlaceholderText('Contoh: Kopi'), 'Kopi');
    await fireEvent.press(getByText('Tambah Kategori'));
    expect(getByPlaceholderText('Contoh: Kopi').props.value).toBe('Kopi');
  });

  it('EditCategoryScreen menampilkan loading dan tombol kembali', async () => {
    mockParams = { id: 'cat-1' };
    categoriesMock.mockReturnValue(queryState(undefined, { isLoading: true }));
    const { getByText, getByLabelText } = await render(<EditCategoryScreen />);
    expect(getByText('Memuat kategori...')).toBeTruthy();
    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('EditCategoryScreen menampilkan error/not found dan refetch', async () => {
    mockParams = { id: 'cat-1' };
    const refetch = jest.fn(async () => undefined);
    categoriesMock.mockReturnValue(queryState(undefined, { isError: true, refetch }));
    const error = await render(<EditCategoryScreen />);
    expect(error.getByText('Kategori tidak ditemukan atau gagal dimuat.')).toBeTruthy();
    await fireEvent.press(error.getByText('Coba Lagi'));
    expect(refetch).toHaveBeenCalled();

    categoriesMock.mockReturnValue(queryState([]));
    const missing = await render(<EditCategoryScreen />);
    expect(missing.getByText('Kategori tidak ditemukan atau gagal dimuat.')).toBeTruthy();
  });

  it('EditCategoryScreen menyimpan perubahan kategori', async () => {
    const mutate = jest.fn<(input: unknown) => unknown>();
    mockParams = { id: 'cat-1' };
    categoriesMock.mockReturnValue(queryState([category]));
    updateCategoryMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    const { getByText } = await render(<EditCategoryScreen />);
    expect(getByText('Edit Kategori')).toBeTruthy();
    expect(getByText('Warna kategori dipilih otomatis.')).toBeTruthy();
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(mutate).toHaveBeenCalledWith({
      id: 'cat-1',
      input: { name: 'Makanan', color: '#F97316', icon: 'label' },
    });
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('EditCategoryScreen menampilkan kategori sistem dan menangani gagal simpan', async () => {
    const mutate = jest.fn(async () => {
      throw new Error('gagal');
    });
    mockParams = { id: 'cat-1' };
    const system = makeCategory({ isSystem: true });
    categoriesMock.mockReturnValue(queryState([system]));
    updateCategoryMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    const { getByText } = await render(<EditCategoryScreen />);
    expect(getByText('Kategori bawaan: hanya nama yang bisa diubah.')).toBeTruthy();
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(getByText('Edit Kategori')).toBeTruthy();
  });
});

describe('Period screens', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    createPeriodMock.mockReturnValue({
      mutateAsync: jest.fn<(input: unknown) => unknown>(),
      isPending: false,
    });
    updatePeriodMock.mockReturnValue({
      mutateAsync: jest.fn<(input: unknown) => unknown>(),
      isPending: false,
    });
    periodsMock.mockReturnValue(queryState([period1]));
  });

  it('NewPeriodScreen memakai urutan default dari jumlah periode', async () => {
    const mutate = jest.fn<(input: unknown) => unknown>();
    createPeriodMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    periodsMock.mockReturnValue(queryState([period1, makePeriod({ id: 'period-2', sortOrder: 2 })]));
    const { getByText, getByPlaceholderText, getByLabelText, getByDisplayValue } = await render(
      <NewPeriodScreen />,
    );
    expect(getByText('Periode Baru')).toBeTruthy();
    expect(getByDisplayValue('3')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Contoh: Gajian Januari'), 'Gajian');
    await fireEvent.press(getByText('Tambah Periode'));
    expect(mutate).toHaveBeenCalledWith({ name: 'Gajian', sortOrder: 3 });
    expect(mockRouter.back).toHaveBeenCalled();

    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalledTimes(2);
  });

  it('NewPeriodScreen menangani data undefined dan gagal simpan', async () => {
    const mutate = jest.fn(async () => {
      throw new Error('gagal');
    });
    createPeriodMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    periodsMock.mockReturnValue(queryState(undefined));
    const { getByText, getByPlaceholderText, getByDisplayValue } = await render(
      <NewPeriodScreen />,
    );
    expect(getByDisplayValue('1')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Contoh: Gajian Januari'), 'Gajian');
    await fireEvent.press(getByText('Tambah Periode'));
    expect(getByText('Periode Baru')).toBeTruthy();
  });

  it('EditPeriodScreen menampilkan loading', async () => {
    mockParams = { id: 'period-1' };
    periodsMock.mockReturnValue(queryState(undefined, { isLoading: true }));
    const { getByText, getByLabelText } = await render(<EditPeriodScreen />);
    expect(getByText('Memuat periode...')).toBeTruthy();
    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('EditPeriodScreen menampilkan error/not found dan refetch', async () => {
    mockParams = { id: 'period-1' };
    const refetch = jest.fn(async () => undefined);
    periodsMock.mockReturnValue(queryState(undefined, { isError: true, refetch }));
    const error = await render(<EditPeriodScreen />);
    expect(error.getByText('Periode tidak ditemukan atau gagal dimuat.')).toBeTruthy();
    await fireEvent.press(error.getByText('Coba Lagi'));
    expect(refetch).toHaveBeenCalled();

    periodsMock.mockReturnValue(queryState([]));
    const missing = await render(<EditPeriodScreen />);
    expect(missing.getByText('Periode tidak ditemukan atau gagal dimuat.')).toBeTruthy();
  });

  it('EditPeriodScreen menyimpan perubahan dan menangani gagal simpan', async () => {
    const mutate = jest.fn<(input: unknown) => unknown>();
    mockParams = { id: 'period-1' };
    periodsMock.mockReturnValue(queryState([period1]));
    updatePeriodMock.mockReturnValue({ mutateAsync: mutate, isPending: false });
    const { getByText } = await render(<EditPeriodScreen />);
    expect(getByText('Edit Periode')).toBeTruthy();
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(mutate).toHaveBeenCalledWith({
      id: 'period-1',
      input: { name: 'Periode 1', sortOrder: 1 },
    });
    expect(mockRouter.back).toHaveBeenCalled();

    updatePeriodMock.mockReturnValue({
      mutateAsync: jest.fn(async () => {
        throw new Error('gagal');
      }),
      isPending: false,
    });
    const failing = await render(<EditPeriodScreen />);
    await fireEvent.press(failing.getByText('Simpan Perubahan'));
    expect(failing.getByText('Edit Periode')).toBeTruthy();
  });
});
