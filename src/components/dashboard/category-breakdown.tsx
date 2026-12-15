import { Text, View } from 'react-native';
import { DonutChart } from '@/components/charts/donut-chart';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/states';
import { percentageOfTotal } from '@/lib/finance/summary';
import { formatCurrency, formatPercent } from '@/lib/utils/format';
import type { MonthlySummary } from '@/types';

interface CategoryBreakdownProps {
  summary: MonthlySummary;
}

export const CategoryBreakdownSkeleton = () => (
  <Card className="mx-5 p-5">
    <View className="items-center">
      <Skeleton className="h-40 w-40 rounded-full" />
    </View>
    <View className="mt-5 gap-4">
      {[0, 1, 2].map((key) => (
        <View key={key} className="gap-2">
          <View className="flex-row items-center gap-2">
            <Skeleton className="h-2.5 w-2.5 rounded-full" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-3.5 w-20" />
          </View>
          <Skeleton className="h-1.5 w-full" />
        </View>
      ))}
    </View>
  </Card>
);

export const CategoryBreakdown = ({ summary }: CategoryBreakdownProps) => {
  if (summary.totalExpenses === 0) {
    return (
      <Card className="mx-5">
        <EmptyState
          icon="pie-chart-outline"
          title="Belum ada pengeluaran"
          description="Tambahkan transaksi pada periode ini untuk melihat rincian kategori."
        />
      </Card>
    );
  }

  return (
    <Card className="mx-5 p-5">
      <View className="items-center">
        <DonutChart
          slices={summary.expensesByCategory.map((entry) => ({
            value: entry.amount,
            color: entry.categoryColor,
          }))}
        >
          <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Total keluar
          </Text>
          <Text className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(summary.totalExpenses)}
          </Text>
        </DonutChart>
      </View>

      <View className="mt-5 gap-3.5">
        {summary.expensesByCategory.map((entry) => {
          const ratio = percentageOfTotal(entry.amount, summary.totalExpenses);
          return (
            <View key={entry.categoryId}>
              <View className="mb-1.5 flex-row items-center justify-between">
                <View className="flex-1 flex-row items-center gap-2">
                  <View
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.categoryColor }}
                  />
                  <Text
                    numberOfLines={1}
                    className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    {entry.categoryName}
                  </Text>
                </View>
                <Text className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(entry.amount)}
                </Text>
                <Text className="ml-2 w-14 text-right text-xs text-slate-400">
                  {formatPercent(ratio)}
                </Text>
              </View>
              <ProgressBar value={ratio} color={entry.categoryColor} />
            </View>
          );
        })}
      </View>
    </Card>
  );
};
