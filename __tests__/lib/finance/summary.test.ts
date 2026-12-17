import { describe, expect, it } from '@jest/globals';
import { UNCATEGORIZED_ID, calculateMonthlySummary, percentageOfTotal } from '@/lib/finance/summary';
import type { Category, Transaction } from '@/types';

const category = (overrides: Partial<Category>): Category => ({
  id: 'c1',
  userId: 'u1',
  name: 'Makanan',
  type: 'expense',
  icon: 'label',
  color: '#FF0000',
  isSystem: false,
  ...overrides,
});

const transaction = (overrides: Partial<Transaction>): Transaction => ({
  id: 't1',
  userId: 'u1',
  periodId: 'p1',
  categoryId: 'c1',
  type: 'expense',
  description: 'Makan siang',
  amount: 20000,
  transactionDate: new Date(2026, 11, 15),
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('percentageOfTotal', () => {
  it('menghitung rasio', () => {
    expect(percentageOfTotal(25, 100)).toBe(0.25);
    expect(percentageOfTotal(25, 0)).toBe(0);
  });
});

describe('calculateMonthlySummary', () => {
  it('menghitung pemasukan, pengeluaran, dan sisa saldo', () => {
    const summary = calculateMonthlySummary({
      periodId: 'p1',
      periodName: 'Periode 1',
      transactions: [
        transaction({ id: 't1', type: 'income', amount: 100000, categoryId: null }),
        transaction({ id: 't2', amount: 20000 }),
        transaction({ id: 't3', amount: 30000 }),
        transaction({ id: 't4', categoryId: null, amount: 5000 }),
      ],
      categories: [category({ id: 'c1', name: 'Makanan', color: '#FF0000' })],
    });

    expect(summary.periodId).toBe('p1');
    expect(summary.periodName).toBe('Periode 1');
    expect(summary.totalIncome).toBe(100000);
    expect(summary.totalExpenses).toBe(55000);
    expect(summary.remainingBalance).toBe(45000);
    expect(summary.transactionCount).toBe(4);
    expect(summary.expensesByCategory).toEqual([
      { categoryId: 'c1', categoryName: 'Makanan', categoryColor: '#FF0000', amount: 50000 },
      {
        categoryId: UNCATEGORIZED_ID,
        categoryName: 'Tanpa kategori',
        categoryColor: '#888888',
        amount: 5000,
      },
    ]);
  });

  it('menangani daftar transaksi kosong', () => {
    const summary = calculateMonthlySummary({
      periodId: null,
      periodName: null,
      transactions: [],
      categories: [],
    });
    expect(summary.totalIncome).toBe(0);
    expect(summary.totalExpenses).toBe(0);
    expect(summary.remainingBalance).toBe(0);
    expect(summary.expensesByCategory).toEqual([]);
    expect(summary.transactionCount).toBe(0);
  });
});
