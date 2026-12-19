import type {
  AuthUser,
  Category,
  MonthlySummary,
  Period,
  Transaction,
} from '@/types';

export const makeUser = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: 'user-1',
  email: 'wildan@example.com',
  displayName: 'Wildan Fathir',
  avatarUrl: null,
  phoneNumber: null,
  birthDate: null,
  timezone: 'Asia/Jakarta',
  currency: 'IDR',
  ...overrides,
});

export const makeCategory = (overrides: Partial<Category> = {}): Category => ({
  id: 'cat-1',
  userId: 'user-1',
  name: 'Makanan',
  type: 'expense',
  icon: 'label',
  color: '#F97316',
  isSystem: false,
  ...overrides,
});

export const makePeriod = (overrides: Partial<Period> = {}): Period => ({
  id: 'period-1',
  userId: 'user-1',
  name: 'Periode 1',
  sortOrder: 1,
  ...overrides,
});

export const makeTransaction = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: 'tx-1',
  userId: 'user-1',
  periodId: 'period-1',
  categoryId: 'cat-1',
  type: 'expense',
  description: 'Makan siang',
  amount: 25000,
  transactionDate: new Date(2026, 11, 15),
  createdAt: new Date(2026, 11, 15, 10, 0, 0),
  updatedAt: new Date(2026, 11, 15, 10, 0, 0),
  ...overrides,
});

export const makeSummary = (overrides: Partial<MonthlySummary> = {}): MonthlySummary => ({
  periodId: 'period-1',
  periodName: 'Periode 1',
  totalIncome: 1000000,
  totalExpenses: 400000,
  remainingBalance: 600000,
  expensesByCategory: [
    { categoryId: 'cat-1', categoryName: 'Makanan', categoryColor: '#F97316', amount: 300000 },
    { categoryId: 'cat-2', categoryName: 'Transportasi', categoryColor: '#3B82F6', amount: 100000 },
  ],
  transactionCount: 5,
  ...overrides,
});
