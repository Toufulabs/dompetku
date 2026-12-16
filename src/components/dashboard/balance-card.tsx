import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils/format';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  periodName: string | null;
  allPeriodsBalance?: number;
  allPeriodsLoading?: boolean;
}

export const BalanceCardSkeleton = () => (
  <View className="mx-5 overflow-hidden rounded-4xl bg-slate-200 p-6 dark:bg-slate-800">
    <Skeleton className="h-3 w-32 bg-slate-300 dark:bg-slate-700" />
    <Skeleton className="mt-3 h-8 w-48 bg-slate-300 dark:bg-slate-700" />
    <View className="mt-5 flex-row gap-3">
      {[0, 1].map((key) => (
        <View key={key} className="flex-1 gap-2 rounded-2xl bg-slate-300/70 p-4 dark:bg-slate-700/70">
          <Skeleton className="h-2.5 w-16 bg-slate-200 dark:bg-slate-600" />
          <Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-600" />
        </View>
      ))}
    </View>
    <View className="mt-4 flex-row items-center justify-between border-t border-slate-300/70 pt-3 dark:border-slate-700">
      <Skeleton className="h-3 w-28 bg-slate-300 dark:bg-slate-700" />
      <Skeleton className="h-4 w-24 bg-slate-300 dark:bg-slate-700" />
    </View>
  </View>
);

export const BalanceCard = ({
  balance,
  totalIncome,
  totalExpenses,
  periodName,
  allPeriodsBalance,
  allPeriodsLoading = false,
}: BalanceCardProps) => {
  const isNegative = balance < 0;

  return (
    <View className="mx-5 overflow-hidden rounded-4xl">
      <LinearGradient
        colors={isNegative ? ['#B91C1C', '#7F1D1D'] : ['#059669', '#064E3B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24 }}
      >
        <View
          className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10"
          pointerEvents="none"
        />
        <View
          className="absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-white/5"
          pointerEvents="none"
        />

        <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-50">
          Sisa Saldo {periodName ? `· ${periodName}` : ''}
        </Text>
        <Text className="mt-2 text-3xl font-extrabold tracking-tight text-white">
          {formatCurrency(balance)}
        </Text>

        <View className="mt-5 flex-row gap-3">
          <View className="flex-1 rounded-2xl bg-white/10 px-4 py-3">
            <Text className="text-[11px] font-medium text-white/70">Pemasukan</Text>
            <Text className="mt-1 text-base font-bold text-white">
              {formatCurrency(totalIncome)}
            </Text>
          </View>
          <View className="flex-1 rounded-2xl bg-white/10 px-4 py-3">
            <Text className="text-[11px] font-medium text-white/70">Pengeluaran</Text>
            <Text className="mt-1 text-base font-bold text-white">
              {formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>

        <View className="mt-4 flex-row items-center justify-between border-t border-white/20 pt-3">
          <Text className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
            Total semua periode
          </Text>
          {allPeriodsLoading ? (
            <View className="h-4 w-24 rounded-md bg-white/25" />
          ) : (
            <Text className="text-sm font-bold text-white">
              {allPeriodsBalance === undefined ? '—' : formatCurrency(allPeriodsBalance)}
            </Text>
          )}
        </View>
      </LinearGradient>
    </View>
  );
};
