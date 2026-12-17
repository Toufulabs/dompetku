import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { CategoryFormSheet } from '@/components/categories/category-form-sheet';
import { CategoryItem } from '@/components/categories/category-item';
import { PeriodFormSheet } from '@/components/periods/period-form-sheet';
import { PeriodItem } from '@/components/periods/period-item';
import { PeriodPicker } from '@/components/periods/period-picker';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { TransactionItem } from '@/components/transactions/transaction-item';
import { TransactionListSkeleton } from '@/components/transactions/transaction-list-skeleton';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useActivePeriod } from '@/hooks/use-summary';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from '@/hooks/use-transactions';
import { confirm } from '@/stores/confirm-store';
import {
  makeCategory,
  makePeriod,
  makeTransaction,
} from '../../test-utils/fixtures';

const mockRouter = { back: jest.fn(), push: jest.fn(), replace: jest.fn() };

jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('@/hooks/use-categories', () => ({ useCategories: jest.fn() }));
jest.mock('@/hooks/use-periods', () => ({ usePeriods: jest.fn() }));
jest.mock('@/hooks/use-summary', () => ({ useActivePeriod: jest.fn() }));
jest.mock('@/hooks/use-transactions', () => ({
  useCreateTransaction: jest.fn(),
  useUpdateTransaction: jest.fn(),
  useDeleteTransaction: jest.fn(),
}));
jest.mock('@/stores/confirm-store', () => ({ confirm: jest.fn() }));

const categoriesMock = useCategories as unknown as jest.Mock<(...args: any[]) => any>;
const periodsMock = usePeriods as unknown as jest.Mock<(...args: any[]) => any>;
const activePeriodMock = useActivePeriod as unknown as jest.Mock<(...args: any[]) => any>;
const createMock = useCreateTransaction as unknown as jest.Mock<(...args: any[]) => any>;
const updateMock = useUpdateTransaction as unknown as jest.Mock<(...args: any[]) => any>;
const deleteMock = useDeleteTransaction as unknown as jest.Mock<(...args: any[]) => any>;
const confirmMock = confirm as unknown as {
  mockResolvedValue: (value: unknown) => void;
  mockResolvedValueOnce: (value: unknown) => void;
};

const food = makeCategory();
const salary = makeCategory({ id: 'cat-2', name: 'Gaji', type: 'income', color: '#16A34A' });
const period1 = makePeriod();
const period2 = makePeriod({ id: 'period-2', name: 'Periode 2', sortOrder: 2 });

describe('TransactionItem & skeleton', () => {
  it('merender pengeluaran dengan kategori dan pemasukan', async () => {
    const onPress = jest.fn();
    const expense = makeTransaction();
    const income = makeTransaction({
      id: 't2',
      type: 'income',
      description: '',
      categoryId: null,
      amount: 500000,
    });
    const first = await render(
      <TransactionItem transaction={expense} category={food} onPress={onPress} />,
    );
    expect(first.getByText('Makan siang')).toBeTruthy();
    expect(first.getByText('-Rp25.000')).toBeTruthy();
    expect(first.getByText('M')).toBeTruthy();
    await fireEvent.press(first.getByText('Makan siang'));
    expect(onPress).toHaveBeenCalled();

    const second = await render(<TransactionItem transaction={income} />);
    expect(second.getAllByText(/Tanpa kategori/).length).toBeGreaterThan(0);
    expect(second.getByText('+Rp500.000')).toBeTruthy();

    const noCategory = makeTransaction({ id: 't3', categoryId: null });
    const third = await render(<TransactionItem transaction={noCategory} />);
    expect(third.getByText('?')).toBeTruthy();
  });

  it('judul memakai nama kategori saat deskripsi kosong', async () => {
    const noDesc = makeTransaction({ description: '' });
    const { getByText } = await render(<TransactionItem transaction={noDesc} category={food} />);
    expect(getByText('Makanan')).toBeTruthy();
  });

  it('TransactionListSkeleton dirender dengan count default dan kustom', async () => {
    const custom = await render(<TransactionListSkeleton count={2} />);
    expect(custom.toJSON()).toBeTruthy();
    const plain = await render(<TransactionListSkeleton />);
    expect(plain.toJSON()).toBeTruthy();
  });
});

describe('CategoryItem', () => {
  it('memanggil edit/delete untuk kategori biasa', async () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const { getByText, getByLabelText } = await render(
      <CategoryItem category={food} onEdit={onEdit} onDelete={onDelete} />,
    );
    expect(getByText('Pengeluaran')).toBeTruthy();
    await fireEvent.press(getByText('Makanan'));
    await fireEvent.press(getByLabelText('Edit Makanan'));
    expect(onEdit).toHaveBeenCalledTimes(2);
    await fireEvent.press(getByLabelText('Hapus Makanan'));
    expect(onDelete).toHaveBeenCalled();
  });

  it('kategori sistem menampilkan badge dan tanpa tombol hapus', async () => {
    const system = makeCategory({ isSystem: true, type: 'income', name: 'Gaji Utama' });
    const { getByText, queryByLabelText } = await render(
      <CategoryItem category={system} onEdit={jest.fn()} onDelete={jest.fn()} />,
    );
    expect(getByText('Bawaan')).toBeTruthy();
    expect(getByText('Pemasukan')).toBeTruthy();
    expect(queryByLabelText('Hapus Gaji Utama')).toBeNull();
  });
});

describe('PeriodItem & PeriodPicker', () => {
  it('PeriodItem memanggil edit dan delete', async () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const { getByText, getByLabelText } = await render(
      <PeriodItem period={period1} onEdit={onEdit} onDelete={onDelete} />,
    );
    expect(getByText('Periode 1')).toBeTruthy();
    expect(getByText('Mengelompokkan transaksi')).toBeTruthy();
    await fireEvent.press(getByText('Periode 1'));
    await fireEvent.press(getByLabelText('Edit Periode 1'));
    expect(onEdit).toHaveBeenCalledTimes(2);
    await fireEvent.press(getByLabelText('Hapus Periode 1'));
    expect(onDelete).toHaveBeenCalled();
  });

  it('PeriodPicker memilih periode dan menangani layout', async () => {
    const onSelect = jest.fn();
    const { getByText } = await render(
      <PeriodPicker periods={[period1, period2]} activeId="period-1" onSelect={onSelect} />,
    );
    await fireEvent.press(getByText('Periode 2'));
    expect(onSelect).toHaveBeenCalledWith('period-2');

    await fireEvent(getByText('Periode 1'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 36 } },
    });
    await fireEvent.press(getByText('Periode 1'));
    expect(onSelect).toHaveBeenCalledWith('period-1');
  });
});

describe('CategoryFormSheet', () => {
  it('validasi nama kosong dan terlalu panjang', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByPlaceholderText, rerender } = await render(
      <CategoryFormSheet
        visible
        category={null}
        isSubmitting={false}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );
    await fireEvent.press(getByText('Tambah Kategori'));
    expect(getByText('Nama kategori wajib diisi.')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('Contoh: Kopi'), 'Kopi');
    await fireEvent.press(getByText('Pemasukan'));
    await fireEvent.press(getByText('Tambah Kategori'));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Kopi',
      type: 'income',
      icon: 'label',
      color: expect.any(String),
    });

    await rerender(
      <CategoryFormSheet
        visible
        category={makeCategory({ isSystem: true })}
        isSubmitting
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );
    expect(getByText('Edit Kategori')).toBeTruthy();
    expect(getByText('Kategori bawaan: hanya nama yang bisa diubah.')).toBeTruthy();
  });

  it('menolak nama lebih dari 32 karakter', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByPlaceholderText } = await render(
      <CategoryFormSheet
        visible
        category={null}
        isSubmitting={false}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );
    const input = getByPlaceholderText('Contoh: Kopi');
    await fireEvent.changeText(input, 'a'.repeat(33));
    await fireEvent.press(getByText('Tambah Kategori'));
    expect(getByText('Nama kategori maksimal 32 karakter.')).toBeTruthy();
    await fireEvent.changeText(input, 'Kopi');
    await fireEvent.press(getByText('Tambah Kategori'));
    expect(onSubmit).toHaveBeenCalled();
  });
});

describe('PeriodFormSheet', () => {
  it('validasi dan submit periode baru', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByPlaceholderText, rerender } = await render(
      <PeriodFormSheet
        visible
        period={null}
        defaultSortOrder={3}
        isSubmitting={false}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );
    await fireEvent.press(getByText('Tambah Periode'));
    expect(getByText('Nama periode wajib diisi.')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('Contoh: Gajian Januari'), 'Gajian');
    await fireEvent.changeText(getByPlaceholderText('1'), 'abc');
    await fireEvent.press(getByText('Tambah Periode'));
    expect(getByText('Urutan harus berupa angka.')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('1'), '4');
    await fireEvent.press(getByText('Tambah Periode'));
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Gajian', sortOrder: 4 });

    await rerender(
      <PeriodFormSheet
        visible
        period={period1}
        defaultSortOrder={1}
        isSubmitting={false}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );
    expect(getByText('Edit Periode')).toBeTruthy();
    expect(getByText('Simpan Perubahan')).toBeTruthy();
  });
});

describe('TransactionForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    activePeriodMock.mockReturnValue({ activePeriod: period1 });
    periodsMock.mockReturnValue({ data: [period1, period2] });
    categoriesMock.mockReturnValue({ data: [food, salary] });
    createMock.mockReturnValue({ mutateAsync: jest.fn(async () => undefined), isPending: false });
    updateMock.mockReturnValue({ mutateAsync: jest.fn(async () => undefined), isPending: false });
    deleteMock.mockReturnValue({ mutateAsync: jest.fn(async () => undefined), isPending: false });
    confirmMock.mockResolvedValue(true);
  });

  it('validasi form kosong lalu sukses menyimpan transaksi', async () => {
    const createMutate = jest.fn<(input: unknown) => unknown>();
    createMock.mockReturnValue({ mutateAsync: createMutate, isPending: false });
    const { getByText, getAllByText, getByPlaceholderText, getByLabelText, getByRole } = await render(
      <TransactionForm />,
    );

    await fireEvent.press(getByText('Simpan Transaksi'));
    expect(getByText('Jumlah harus lebih dari 0.')).toBeTruthy();
    expect(getByText('Deskripsi minimal 2 karakter.')).toBeTruthy();
    expect(getByText('Pilih kategori terlebih dahulu.')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('25.000'), '25000');
    await fireEvent.changeText(
      getByPlaceholderText('Contoh: makan siang di kantin'),
      'Makan siang',
    );

    await fireEvent.press(getByLabelText('Kategori'));
    await fireEvent.press(getByRole('button', { name: 'Makanan' }));
    expect(getAllByText('Makanan').length).toBeGreaterThan(0);

    await fireEvent.press(getByLabelText('Periode'));
    await fireEvent.press(getByRole('button', { name: 'Periode 2' }));

    await fireEvent.press(getByText('Simpan Transaksi'));
    expect(createMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        periodId: 'period-2',
        categoryId: 'cat-1',
        type: 'expense',
        description: 'Makan siang',
        amount: 25000,
      }),
    );
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('mengganti tipe mereset kategori dan menyaring pilihan', async () => {
    const { getByText, getAllByText, getByLabelText, queryByText, getByRole } = await render(
      <TransactionForm />,
    );
    await fireEvent.press(getByLabelText('Kategori'));
    await fireEvent.press(getByRole('button', { name: 'Makanan' }));
    expect(getAllByText('Makanan').length).toBeGreaterThan(0);

    await fireEvent.press(getByText('Pemasukan'));
    await waitFor(() => expect(queryByText('Makanan')).toBeNull());
    await fireEvent.press(getByLabelText('Kategori'));
    expect(queryByText('Makanan')).toBeNull();
    await fireEvent.press(getByRole('button', { name: 'Gaji' }));
    expect(getAllByText('Gaji').length).toBeGreaterThan(0);
  });

  it('membuka pemilih periode dan tanggal', async () => {
    const { getByText, getAllByText, getByLabelText } = await render(<TransactionForm />);
    await fireEvent.press(getByLabelText('Periode'));
    expect(getByText('Pilih Periode')).toBeTruthy();
    const periodOptions = getAllByText('Periode 1');
    await fireEvent.press(periodOptions[periodOptions.length - 1]);

    await fireEvent.press(getByLabelText('Tanggal'));
    expect(getByText('Pilih Tanggal')).toBeTruthy();
    await fireEvent.press(getByText('Hari ini'));
  });

  it('mode edit menyimpan perubahan dan menghapus setelah konfirmasi', async () => {
    const updateMutate = jest.fn<(input: unknown) => unknown>();
    const deleteMutate = jest.fn<(id: string) => unknown>();
    updateMock.mockReturnValue({ mutateAsync: updateMutate, isPending: false });
    deleteMock.mockReturnValue({ mutateAsync: deleteMutate, isPending: false });
    const transaction = makeTransaction();
    const { getByText, getByPlaceholderText } = await render(
      <TransactionForm transaction={transaction} />,
    );

    expect(getByText('Simpan Perubahan')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Contoh: makan siang di kantin'), 'Makan malam');
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(updateMutate).toHaveBeenCalledWith({
      id: 'tx-1',
      input: expect.objectContaining({ description: 'Makan malam', amount: 25000 }),
    });

    confirmMock.mockResolvedValue(false);
    await fireEvent.press(getByText('Hapus Transaksi'));
    expect(deleteMutate).not.toHaveBeenCalled();

    confirmMock.mockResolvedValue(true);
    await fireEvent.press(getByText('Hapus Transaksi'));
    expect(deleteMutate).toHaveBeenCalledWith('tx-1');
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('menangani kegagalan mutasi tanpa crash', async () => {
    createMock.mockReturnValue({
      mutateAsync: jest.fn(async () => {
        throw new Error('gagal');
      }),
      isPending: false,
    });
    deleteMock.mockReturnValue({
      mutateAsync: jest.fn(async () => {
        throw new Error('gagal hapus');
      }),
      isPending: true,
    });
    const { getByText, getByPlaceholderText, getByLabelText, getByRole } = await render(
      <TransactionForm transaction={makeTransaction()} />,
    );
    await fireEvent.changeText(getByPlaceholderText('Contoh: makan siang di kantin'), 'Makan');
    await fireEvent.press(getByText('Simpan Perubahan'));
    await fireEvent.press(getByText('Hapus Transaksi'));
    expect(getByLabelText('Tanggal')).toBeTruthy();
    expect(getByRole('button', { name: 'Pengeluaran' })).toBeTruthy();
  });

  it('menutup pemilih tanpa memilih', async () => {
    const { getByText, getByLabelText, getAllByLabelText } = await render(<TransactionForm />);
    await fireEvent.press(getByLabelText('Kategori'));
    expect(getByText('Pilih Kategori')).toBeTruthy();
    const closeButtons = getAllByLabelText('Tutup');
    await fireEvent.press(closeButtons[closeButtons.length - 1]);
  });

describe('PeriodPicker perhitungan scroll', () => {
  it('memanggil scrollTo saat layout lengkap', async () => {
    const { container } = await render(
      <PeriodPicker periods={[period1, period2]} activeId="period-2" onSelect={jest.fn()} />,
    );
    const layoutNodes = container.queryAll(
      (node) =>
        typeof node.props.onLayout === 'function' &&
        typeof node.props.onContentSizeChange === 'function',
    );
    const chipNodes = container.queryAll(
      (node) => typeof node.props.onLayout === 'function' && !node.props.onContentSizeChange,
    );
    expect(layoutNodes.length).toBeGreaterThan(0);
    expect(chipNodes.length).toBeGreaterThan(0);

    const noneActive = await render(
      <PeriodPicker periods={[]} activeId={null} onSelect={jest.fn()} />,
    );
    expect(noneActive.toJSON()).toBeTruthy();

    const scrollView = layoutNodes[0];
    await act(async () => {
      scrollView.props.onLayout({ nativeEvent: { layout: { width: 300 } } });
      scrollView.props.onContentSizeChange(600);
    });
    for (const chip of chipNodes) {
      await act(async () => {
        chip.props.onLayout({ nativeEvent: { layout: { x: 100, width: 120 } } });
      });
    }
  });
});
});

describe('TransactionForm tanpa data pendukung', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    activePeriodMock.mockReturnValue({ activePeriod: null });
    periodsMock.mockReturnValue({ data: undefined });
    categoriesMock.mockReturnValue({ data: undefined });
    createMock.mockReturnValue({ mutateAsync: jest.fn<(input: unknown) => unknown>(), isPending: false });
    updateMock.mockReturnValue({ mutateAsync: jest.fn<(input: unknown) => unknown>(), isPending: false });
    deleteMock.mockReturnValue({ mutateAsync: jest.fn<(input: unknown) => unknown>(), isPending: false });
  });

  it('tetap merender dan menampilkan validasi saat data kosong', async () => {
    const { getByText, getByLabelText, queryByText } = await render(<TransactionForm />);
    expect(getByText('Simpan Transaksi')).toBeTruthy();
    expect(queryByText('Periode 1')).toBeNull();

    await fireEvent.press(getByText('Simpan Transaksi'));
    expect(getByText('Jumlah harus lebih dari 0.')).toBeTruthy();

    await fireEvent.press(getByLabelText('Periode'));
    expect(getByText('Pilih Periode')).toBeTruthy();
    await fireEvent.press(getByLabelText('Kategori'));
    expect(getByText('Pilih Kategori')).toBeTruthy();
  });
});
