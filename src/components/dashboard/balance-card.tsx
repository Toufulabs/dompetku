import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import { formatCurrency } from '@/lib/utils/format';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  periodName: string | null;
}

/** Kartu utama saldo periode: fokus utama dashboard & laporan. */
export const BalanceCard = ({
  balance,
  totalIncome,
  totalExpenses,
  periodName,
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
      </LinearGradient>
    </View>
  );
};
