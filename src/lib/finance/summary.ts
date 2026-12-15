import type { Category, CategoryExpense, MonthlySummary, Transaction } from '@/types';

export const UNCATEGORIZED_ID = 'uncategorized';

/** Persentase sebuah nominal terhadap total pengeluaran (0 bila total 0). */
export const percentageOfTotal = (amount: number, total: number): number =>
  total > 0 ? amount / total : 0;

interface CalculateSummaryArgs {
  periodId: string | null;
  periodName: string | null;
  transactions: Transaction[];
  categories: Category[];
}

/**
 * Menghitung ringkasan satu periode dari transaksi yang sudah diambil.
 * Sengaja pure function supaya gampang dites dan bisa dipakai di mana saja.
 */
export const calculateMonthlySummary = ({
  periodId,
  periodName,
  transactions,
  categories,
}: CalculateSummaryArgs): MonthlySummary => {
  let income = 0;
  let expenses = 0;
  const expenseByCategory = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      income += transaction.amount;
      continue;
    }
    expenses += transaction.amount;
    const key = transaction.categoryId ?? UNCATEGORIZED_ID;
    expenseByCategory.set(key, (expenseByCategory.get(key) ?? 0) + transaction.amount);
  }

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const expensesByCategory: CategoryExpense[] = [...expenseByCategory.entries()]
    .map(([categoryId, amount]) => {
      const category = categoryById.get(categoryId);
      return {
        categoryId,
        categoryName: category?.name ?? 'Tanpa kategori',
        categoryColor: category?.color ?? '#888888',
        amount,
      };
    })
    .sort((first, second) => second.amount - first.amount);

  return {
    periodId,
    periodName,
    totalIncome: income,
    totalExpenses: expenses,
    remainingBalance: income - expenses,
    expensesByCategory,
    transactionCount: transactions.length,
  };
};
