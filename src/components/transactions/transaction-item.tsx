import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { hexToRgba } from '@/lib/utils/color';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type { Category, Transaction } from '@/types';

interface TransactionItemProps {
  transaction: Transaction;
  category?: Category;
  onPress?: () => void;
}

/** Baris transaksi reusable (dipakai dashboard, riwayat, laporan). */
export const TransactionItem = ({ transaction, category, onPress }: TransactionItemProps) => {
  const isIncome = transaction.type === 'income';
  const accent = isIncome ? '#16A34A' : (category?.color ?? '#64748B');
  const title =
    transaction.description.length > 0
      ? transaction.description
      : (category?.name ?? 'Tanpa kategori');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl px-1 py-3 active:bg-slate-50 dark:active:bg-slate-800/60"
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: hexToRgba(accent, 0.14) }}
      >
        {isIncome ? (
          <Ionicons name="arrow-down" size={18} color="#16A34A" />
        ) : (
          <Text className="text-base font-bold" style={{ color: accent }}>
            {category?.name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        )}
      </View>

      <View className="flex-1">
        <Text
          numberOfLines={1}
          className="text-[15px] font-semibold text-slate-900 dark:text-slate-100"
        >
          {title}
        </Text>
        <Text numberOfLines={1} className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {category?.name ?? 'Tanpa kategori'} · {formatDate(transaction.transactionDate)}
        </Text>
      </View>

      <Text
        className="text-[15px] font-bold"
        style={{ color: isIncome ? '#16A34A' : '#DC2626' }}
      >
        {isIncome ? '+' : '-'}
        {formatCurrency(transaction.amount)}
      </Text>
    </Pressable>
  );
};
