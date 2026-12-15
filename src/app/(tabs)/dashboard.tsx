import { useRouter } from 'expo-router';
import { Image, View } from 'react-native';
import logo from '@/assets/images/logo.png';
import { BalanceCard } from '@/components/dashboard/balance-card';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { StatCards } from '@/components/dashboard/stat-cards';
import { PeriodPicker } from '@/components/periods/period-picker';
import { AppHeader } from '@/components/ui/app-header';
import { Fab } from '@/components/ui/fab';
import { ScreenScroll } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useCurrentUser } from '@/hooks/use-auth';
import { useCategories } from '@/hooks/use-categories';
import { useActivePeriod, useMonthlySummary } from '@/hooks/use-summary';
import { useTransactions } from '@/hooks/use-transactions';
import { formatMonthYear } from '@/lib/utils/format';

const HeaderLogo = () => (
  <Image source={logo} style={{ width: 42, height: 42 }} resizeMode="contain" />
);

const DashboardScreen = () => {
  const router = useRouter();
  const user = useCurrentUser();
  const { periods, activePeriod, setPeriodId, isLoading, isError, refetch } = useActivePeriod();
  const { summary, isLoading: isSummaryLoading, isError: isSummaryError, refetch: refetchSummary } =
    useMonthlySummary(activePeriod?.id ?? null);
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
  };

  const openTransaction = (id: string) => router.push({ pathname: '/transaction/[id]', params: { id } });

  if (isLoading) {
    return (
      <View className="flex-1 bg-slate-50 dark:bg-slate-950">
        <AppHeader
          title="Dompetku"
          subtitle="Ringkasan keuangan bulanan"
          right={<HeaderLogo />}
        />
        <LoadingState />
      </View>
    );
  }

  if (isError || isSummaryError) {
    return (
      <View className="flex-1 bg-slate-50 dark:bg-slate-950">
        <AppHeader
          title="Dompetku"
          subtitle="Ringkasan keuangan bulanan"
          right={<HeaderLogo />}
        />
        <ErrorState
          message="Gagal memuat ringkasan. Periksa koneksi internet Anda."
          onRetry={() => {
            refetch();
            refetchSummary();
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
        right={<HeaderLogo />}
      />

      <ScreenScroll refreshing={isRefreshing} onRefresh={handleRefresh}>
        <View className="mb-5">
          <PeriodPicker periods={periods} activeId={activePeriod?.id ?? null} onSelect={setPeriodId} />
        </View>

        <BalanceCard
          balance={summary.remainingBalance}
          totalIncome={summary.totalIncome}
          totalExpenses={summary.totalExpenses}
          periodName={activePeriod?.name ?? null}
        />

        <View className="mt-3">
          <StatCards totalIncome={summary.totalIncome} totalExpenses={summary.totalExpenses} />
        </View>

        <View className="mt-7 px-5">
          <SectionHeader title="Pengeluaran per Kategori" />
        </View>
        {isSummaryLoading ? <LoadingState message="Menghitung ringkasan..." /> : <CategoryBreakdown summary={summary} />}

        <View className="mt-7 px-5">
          <SectionHeader title="Transaksi Terakhir" />
        </View>
        <RecentTransactions
          transactions={transactions}
          categories={categories}
          onPressTransaction={(transaction) => openTransaction(transaction.id)}
          onSeeAll={() => router.push('/transactions')}
        />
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
