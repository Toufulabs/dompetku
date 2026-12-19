import { useRouter } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { BalanceCard, BalanceCardSkeleton } from '@/components/dashboard/balance-card';
import {
  CategoryBreakdown,
  CategoryBreakdownSkeleton,
} from '@/components/dashboard/category-breakdown';
import {
  RecentTransactions,
  RecentTransactionsSkeleton,
} from '@/components/dashboard/recent-transactions';
import { StatCards, StatCardsSkeleton } from '@/components/dashboard/stat-cards';
import { PeriodPicker } from '@/components/periods/period-picker';
import { AppHeader } from '@/components/ui/app-header';
import { Fab } from '@/components/ui/fab';
import { ScreenScroll } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/states';
import { useCurrentUser } from '@/hooks/use-auth';
import { useCategories } from '@/hooks/use-categories';
import { useActivePeriod, useMonthlySummary, useTotalSummary } from '@/hooks/use-summary';
import { useTransactions } from '@/hooks/use-transactions';
import { formatMonthYear } from '@/lib/utils/format';
import type { AuthUser } from '@/types';

interface HeaderAvatarProps {
  user: AuthUser | null;
}

const HeaderAvatar = ({ user }: HeaderAvatarProps) => {
  const initial = user?.displayName?.charAt(0)?.toUpperCase() ?? 'D';

  if (user?.avatarUrl) {
    return (
      <Image
        testID="dashboard-avatar"
        source={{ uri: user.avatarUrl }}
        className="h-10 w-10 rounded-full border border-brand-200 dark:border-slate-700"
      />
    );
  }

  return (
    <View
      testID="dashboard-avatar-fallback"
      className="h-10 w-10 items-center justify-center rounded-full border border-brand-200 bg-brand-100 dark:border-brand-800 dark:bg-brand-900/40"
    >
      <Text className="text-sm font-bold text-brand-700 dark:text-brand-300">{initial}</Text>
    </View>
  );
};

const DashboardScreen = () => {
  const router = useRouter();
  const user = useCurrentUser();
  const { periods, activePeriod, setPeriodId, isLoading, isError, refetch } = useActivePeriod();
  const { summary, isLoading: isSummaryLoading, isError: isSummaryError, refetch: refetchSummary } =
    useMonthlySummary(activePeriod?.id ?? null);
  const totalQuery = useTotalSummary();
  const transactionsQuery = useTransactions(
    { periodId: activePeriod?.id ?? null },
    { enabled: Boolean(activePeriod?.id) },
  );
  const categoriesQuery = useCategories();

  const transactions = transactionsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const isRefreshing = transactionsQuery.isRefetching;

  const handleRefresh = () => {
    void refetch();
    void transactionsQuery.refetch();
    void categoriesQuery.refetch();
    totalQuery.refetch();
  };

  const openTransaction = (id: string) => router.push({ pathname: '/transaction/[id]', params: { id } });

  if (isLoading) {
    return (
      <View className="flex-1 bg-slate-50 dark:bg-slate-950">
        <AppHeader
          title="Dompetku"
          subtitle="Ringkasan keuangan bulanan"
          right={<HeaderAvatar user={user} />}
        />
        <ScreenScroll>
          <View className="mb-5 flex-row gap-2 px-5">
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </View>
          <BalanceCardSkeleton />
          <View className="mt-3">
            <StatCardsSkeleton />
          </View>
          <View className="mt-7 px-5">
            <SectionHeader title="Pengeluaran per Kategori" />
          </View>
          <CategoryBreakdownSkeleton />
          <View className="mt-7 px-5">
            <SectionHeader title="Transaksi Terakhir" />
          </View>
          <RecentTransactionsSkeleton />
        </ScreenScroll>
      </View>
    );
  }

  if (isError || isSummaryError) {
    return (
      <View className="flex-1 bg-slate-50 dark:bg-slate-950">
        <AppHeader
          title="Dompetku"
          subtitle="Ringkasan keuangan bulanan"
          right={<HeaderAvatar user={user} />}
        />
        <ErrorState
          message="Gagal memuat ringkasan. Periksa koneksi internet Anda."
          onRetry={() => {
            void refetch();
            void refetchSummary();
          }}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <AppHeader
        title={`Halo, ${user?.displayName.split(' ')[0] ?? 'Pengguna'}`}
        subtitle={formatMonthYear(new Date())}
        right={<HeaderAvatar user={user} />}
      />

      <ScreenScroll refreshing={isRefreshing} onRefresh={handleRefresh}>
        <View className="mb-5">
          <PeriodPicker periods={periods} activeId={activePeriod?.id ?? null} onSelect={setPeriodId} />
        </View>

        {isSummaryLoading ? (
          <BalanceCardSkeleton />
        ) : (
          <BalanceCard
            balance={summary.remainingBalance}
            totalIncome={summary.totalIncome}
            totalExpenses={summary.totalExpenses}
            periodName={activePeriod?.name ?? null}
            allPeriodsBalance={
              totalQuery.isError ? undefined : totalQuery.summary.remainingBalance
            }
            allPeriodsLoading={totalQuery.isLoading}
          />
        )}

        <View className="mt-3">
          {isSummaryLoading ? (
            <StatCardsSkeleton />
          ) : (
            <StatCards totalIncome={summary.totalIncome} totalExpenses={summary.totalExpenses} />
          )}
        </View>

        <View className="mt-7 px-5">
          <SectionHeader title="Pengeluaran per Kategori" />
        </View>
        {isSummaryLoading ? (
          <CategoryBreakdownSkeleton />
        ) : (
          <CategoryBreakdown summary={summary} />
        )}

        <View className="mt-7 px-5">
          <SectionHeader title="Transaksi Terakhir" />
        </View>
        {transactionsQuery.isLoading || categoriesQuery.isLoading ? (
          <RecentTransactionsSkeleton />
        ) : (
          <RecentTransactions
            transactions={transactions}
            categories={categories}
            onPressTransaction={(transaction) => openTransaction(transaction.id)}
            onSeeAll={() => router.push('/transactions')}
          />
        )}
      </ScreenScroll>

      <Fab
        accessibilityLabel="Tambah transaksi"
        label="Transaksi"
        onPress={() => router.push('/transaction/new')}
      />
    </View>
  );
};

export default DashboardScreen;
