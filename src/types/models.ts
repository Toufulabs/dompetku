/** Tipe transaksi & kategori, sepadan dengan enum Postgres `transaction_type`. */
export type TransactionType = 'income' | 'expense';

/** Preferensi tema yang dipilih pengguna. */
export type ThemeMode = 'light' | 'dark' | 'system';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

/** Baris mentah tabel `categories` (snake_case dari PostgREST). */
export interface CategoryRow {
  id: string;
  user_id: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

/** Kategori sudah dipetakan ke bentuk domain (camelCase). */
export interface Category {
  id: string;
  userId: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  /** Kategori bawaan sistem (user_id null) tidak boleh dihapus. */
  isSystem: boolean;
}

export interface CategoryInput {
  name: string;
  type: TransactionType;
  color: string;
  icon?: string;
}

/** Baris mentah tabel `transactions`. */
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
  /** Nominal Rupiah bulat (kolom numeric di Supabase). */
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

/** Filter daftar transaksi, null/undefined berarti "semua". */
export interface TransactionFilter {
  periodId?: string | null;
  categoryId?: string | null;
  type?: TransactionType | null;
  search?: string;
  ascending?: boolean;
}

/** Baris mentah tabel `periods`. */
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

/** Total pengeluaran per kategori pada satu periode. */
export interface CategoryExpense {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  amount: number;
}

/** Hasil perhitungan keuangan satu periode. */
export interface MonthlySummary {
  periodId: string | null;
  periodName: string | null;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  expensesByCategory: CategoryExpense[];
  transactionCount: number;
}
