import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils/format';

interface StatCardsProps {
  totalIncome: number;
  totalExpenses: number;
}

export const StatCardsSkeleton = () => (
  <View className="flex-row gap-3 px-5">
    {[0, 1].map((key) => (
      <Card key={key} className="flex-1 p-4">
        <View className="flex-row items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-xl" />
          <Skeleton className="h-3 w-12" />
        </View>
        <Skeleton className="mt-3 h-5 w-24" />
      </Card>
    ))}
  </View>
);

export const StatCards = ({ totalIncome, totalExpenses }: StatCardsProps) => (
  <View className="flex-row gap-3 px-5">
    <Card className="flex-1 p-4">
      <View className="flex-row items-center gap-2">
        <View className="h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/40">
          <Ionicons name="arrow-down" size={16} color="#16A34A" />
        </View>
        <Text className="text-xs font-semibold text-slate-500 dark:text-slate-400">Masuk</Text>
      </View>
      <Text className="mt-3 text-[17px] font-bold text-slate-900 dark:text-slate-100">
        {formatCurrency(totalIncome)}
      </Text>
    </Card>

    <Card className="flex-1 p-4">
      <View className="flex-row items-center gap-2">
        <View className="h-8 w-8 items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/40">
          <Ionicons name="arrow-up" size={16} color="#DC2626" />
        </View>
        <Text className="text-xs font-semibold text-slate-500 dark:text-slate-400">Keluar</Text>
      </View>
      <Text className="mt-3 text-[17px] font-bold text-slate-900 dark:text-slate-100">
        {formatCurrency(totalExpenses)}
      </Text>
    </Card>
  </View>
);
