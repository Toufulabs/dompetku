import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { DonutChart } from '@/components/charts/donut-chart';
import { BalanceCard, BalanceCardSkeleton } from '@/components/dashboard/balance-card';
import { CategoryBreakdown, CategoryBreakdownSkeleton } from '@/components/dashboard/category-breakdown';
import {
  RecentTransactions,
  RecentTransactionsSkeleton,
} from '@/components/dashboard/recent-transactions';
import { StatCards, StatCardsSkeleton } from '@/components/dashboard/stat-cards';
import { makeCategory, makeSummary, makeTransaction } from '../../test-utils/fixtures';

describe('BalanceCard', () => {
  it('merender saldo positif dan total semua periode', async () => {
    const { getByText } = await render(
      <BalanceCard
        balance={1500000}
        totalIncome={2000000}
        totalExpenses={500000}
        periodName="Periode 1"
        allPeriodsBalance={3000000}
      />,
    );
    expect(getByText('Sisa Saldo · Periode 1')).toBeTruthy();
    expect(getByText('Rp1.500.000')).toBeTruthy();
    expect(getByText('Rp2.000.000')).toBeTruthy();
    expect(getByText('Rp500.000')).toBeTruthy();
    expect(getByText('Rp3.000.000')).toBeTruthy();
  });

  it('merender saldo negatif, tanpa nama periode, dan placeholder total', async () => {
    const { getByText } = await render(
      <BalanceCard
        balance={-5000}
        totalIncome={0}
        totalExpenses={5000}
        periodName={null}
      />,
    );
    expect(getByText('Sisa Saldo')).toBeTruthy();
    expect(getByText('—')).toBeTruthy();
    expect(getByText('-Rp5.000')).toBeTruthy();
  });

  it('menampilkan skeleton saat total semua periode loading', async () => {
    const { queryByText } = await render(
      <BalanceCard
        balance={0}
        totalIncome={0}
        totalExpenses={0}
        periodName="P"
        allPeriodsLoading
      />,
    );
    expect(queryByText('—')).toBeNull();
  });

  it('BalanceCardSkeleton dirender', async () => {
    const { toJSON } = await render(<BalanceCardSkeleton />);
    expect(toJSON()).toBeTruthy();
  });
});

describe('StatCards', () => {
  it('merender pemasukan dan pengeluaran', async () => {
    const { getByText } = await render(
      <StatCards totalIncome={100000} totalExpenses={25000} />,
    );
    expect(getByText('Masuk')).toBeTruthy();
    expect(getByText('Keluar')).toBeTruthy();
    expect(getByText('Rp100.000')).toBeTruthy();
    expect(getByText('Rp25.000')).toBeTruthy();
  });

  it('StatCardsSkeleton dirender', async () => {
    const { toJSON } = await render(<StatCardsSkeleton />);
    expect(toJSON()).toBeTruthy();
  });
});

describe('DonutChart', () => {
  it('merender slice dan children', async () => {
    const { toJSON } = await render(
      <DonutChart slices={[{ value: 60, color: '#F97316' }, { value: 40, color: '#3B82F6' }]}>
        <></>
      </DonutChart>,
    );
    expect(toJSON()).toBeTruthy();
  });

  it('menangani total nol', async () => {
    const { toJSON } = await render(<DonutChart slices={[{ value: 0, color: '#000' }]} size={100} thickness={10} />);
    expect(toJSON()).toBeTruthy();
  });
});

describe('CategoryBreakdown', () => {
  it('menampilkan empty state saat belum ada pengeluaran', async () => {
    const { getByText } = await render(
      <CategoryBreakdown summary={makeSummary({ totalExpenses: 0, expensesByCategory: [] })} />,
    );
    expect(getByText('Belum ada pengeluaran')).toBeTruthy();
  });

  it('menampilkan rincian kategori dengan persentase', async () => {
    const { getByText } = await render(<CategoryBreakdown summary={makeSummary()} />);
    expect(getByText('Total keluar')).toBeTruthy();
    expect(getByText('Makanan')).toBeTruthy();
    expect(getByText('Transportasi')).toBeTruthy();
    expect(getByText('75,0%')).toBeTruthy();
    expect(getByText('25,0%')).toBeTruthy();
  });

  it('CategoryBreakdownSkeleton dirender', async () => {
    const { toJSON } = await render(<CategoryBreakdownSkeleton />);
    expect(toJSON()).toBeTruthy();
  });
});

describe('RecentTransactions', () => {
  const onPressTransaction = jest.fn();
  const onSeeAll = jest.fn();
  const category = makeCategory();
  const transactions = [
    makeTransaction({ id: 't1', categoryId: 'cat-1', description: 'Makan siang' }),
    makeTransaction({ id: 't2', categoryId: null, description: '', type: 'income', amount: 500000 }),
  ];

  it('menampilkan empty state saat kosong', async () => {
    const { getByText } = await render(
      <RecentTransactions
        transactions={[]}
        categories={[]}
        onPressTransaction={onPressTransaction}
        onSeeAll={onSeeAll}
      />,
    );
    expect(getByText('Belum ada transaksi')).toBeTruthy();
  });

  it('merender transaksi terbaru, memanggil aksi, dan memotong limit', async () => {
    const { getByText } = await render(
      <RecentTransactions
        transactions={transactions}
        categories={[category]}
        onPressTransaction={onPressTransaction}
        onSeeAll={onSeeAll}
        limit={1}
      />,
    );
    expect(getByText('Makan siang')).toBeTruthy();
    expect(getByText(/^Makanan · /)).toBeTruthy();
    await fireEvent.press(getByText('Makan siang'));
    expect(onPressTransaction).toHaveBeenCalledWith(transactions[0]);
    await fireEvent.press(getByText('Lihat semua transaksi'));
    expect(onSeeAll).toHaveBeenCalled();
  });

  it('RecentTransactionsSkeleton dirender', async () => {
    const { toJSON } = await render(<RecentTransactionsSkeleton count={2} />);
    expect(toJSON()).toBeTruthy();
  });

describe('RecentTransactions tanpa kategori', () => {
  it('merender transaksi dengan categoryId null', async () => {
    const item = makeTransaction({ id: 't9', categoryId: null, description: 'Tanpa kategori' });
    const { getByText } = await render(
      <RecentTransactions
        transactions={[item]}
        categories={[makeCategory()]}
        onPressTransaction={jest.fn()}
        onSeeAll={jest.fn()}
      />,
    );
    expect(getByText('Tanpa kategori')).toBeTruthy();
  });
});
});
