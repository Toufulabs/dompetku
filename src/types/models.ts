export type TransactionType = 'income' | 'expense';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  phoneNumber: string | null;
  birthDate: string | null;
  timezone: string;
  currency: string;
}

export interface CategoryRow {
  id: string;
  user_id: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface Category {
  id: string;
  userId: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isSystem: boolean;
}

export interface CategoryInput {
  name: string;
  type: TransactionType;
  color: string;
  icon?: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  period_id: string | null;
  category_id: string | null;
  type: TransactionType;
  description: string;
  amount: number | string;
  transaction_date: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  userId: string;
  periodId: string | null;
  categoryId: string | null;
  type: TransactionType;
  description: string;
  amount: number;
  transactionDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionInput {
  periodId: string;
  categoryId: string | null;
  type: TransactionType;
  description: string;
  amount: number;
  transactionDate: Date;
}

export interface TransactionFilter {
  periodId?: string | null;
  categoryId?: string | null;
  type?: TransactionType | null;
  search?: string;
  ascending?: boolean;
}

export interface PeriodRow {
  id: string;
  user_id: string;
  name: string;
  sort_order: number;
}

export interface Period {
  id: string;
  userId: string;
  name: string;
  sortOrder: number;
}

export interface PeriodInput {
  name: string;
  sortOrder: number;
}

export interface CategoryExpense {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  amount: number;
}

export interface MonthlySummary {
  periodId: string | null;
  periodName: string | null;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  expensesByCategory: CategoryExpense[];
  transactionCount: number;
}

export interface TransactionPage {
  items: Transaction[];
  nextOffset: number | null;
  hasMore: boolean;
}

export interface AppRelease {
  version: string;
  tag: string;
  notes: string;
  releaseUrl: string;
  publishedAt: string;
}

export interface ProfileInput {
  displayName: string;
  phoneNumber: string;
  birthDate: string;
  timezone: string;
  currency: string;
}
