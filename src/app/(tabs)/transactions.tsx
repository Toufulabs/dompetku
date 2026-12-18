import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import { TransactionItem } from '@/components/transactions/transaction-item';
import { TransactionListSkeleton } from '@/components/transactions/transaction-list-skeleton';
import { AppHeader } from '@/components/ui/app-header';
import { IconButton } from '@/components/ui/button';
import { Fab } from '@/components/ui/fab';
import { FilterChip } from '@/components/ui/filter-chip';
import { OptionSheet } from '@/components/ui/option-sheet';
import { Screen } from '@/components/ui/screen';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useInfiniteTransactions } from '@/hooks/use-transactions';
import { formatCurrency } from '@/lib/utils/format';
import type { Transaction, TransactionType } from '@/types';

type ActiveSheet = 'period' | 'category' | 'type' | null;

const TYPE_LABEL: Record<TransactionType, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
};

const TransactionsScreen = () => {
  const router = useRouter();
  const periodsQuery = usePeriods();
  const categoriesQuery = useCategories();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [periodId, setPeriodId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [type, setType] = useState<TransactionType | null>(null);
  const [ascending, setAscending] = useState(false);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timeout);
  }, [search]);

  const filter = useMemo(
    () => ({ periodId, categoryId, type, search: debouncedSearch, ascending }),
    [periodId, categoryId, type, debouncedSearch, ascending],
  );

  const transactionsQuery = useInfiniteTransactions(filter);
  const transactions = useMemo(
    () => transactionsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [transactionsQuery.data],
  );
  const categories = categoriesQuery.data ?? [];
  const periods = periodsQuery.data ?? [];
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  const totalAmount = transactions.reduce(
    (sum, transaction) => sum + (transaction.type === 'income' ? transaction.amount : -transaction.amount),
    0,
  );

  const periodLabel = periods.find((period) => period.id === periodId)?.name ?? 'Periode';
  const categoryLabel =
    categories.find((category) => category.id === categoryId)?.name ?? 'Kategori';
  const typeLabel = type ? TYPE_LABEL[type] : 'Tipe';

  const openTransaction = (transaction: Transaction) =>
    router.push({ pathname: '/transaction/[id]', params: { id: transaction.id } });

  return (
    <Screen>
      <AppHeader
        title="Transaksi"
        subtitle={
          transactionsQuery.isLoading
            ? 'Memuat transaksi...'
            : `${transactions.length} transaksi · ${formatCurrency(totalAmount)}`
        }
        right={
          <IconButton
            accessibilityLabel="Urutkan tanggal"
            onPress={() => setAscending((previous) => !previous)}
            icon={<Ionicons name={ascending ? 'arrow-up' : 'arrow-down'} size={18} color="#64748B" />}
          />
        }
      />

      <View className="px-5">
        <TextField
          value={search}
          onChangeText={setSearch}
          placeholder="Cari deskripsi transaksi..."
          leftAdornment={<Ionicons name="search" size={16} color="#94A3B8" />}
          rightAdornment={
            search.length > 0 ? (
              <Pressable accessibilityLabel="Bersihkan pencarian" onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </Pressable>
            ) : null
          }
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-3 flex-grow-0"
        contentContainerClassName="flex-row items-center gap-2 px-5"
      >
        <FilterChip
          icon="calendar-outline"
          label={periodLabel}
          isActive={Boolean(periodId)}
          onPress={() => setActiveSheet('period')}
        />
        <FilterChip
          icon="pricetag-outline"
          label={categoryLabel}
          isActive={Boolean(categoryId)}
          onPress={() => setActiveSheet('category')}
        />
        <FilterChip
          icon="swap-vertical"
          label={typeLabel}
          isActive={Boolean(type)}
          onPress={() => setActiveSheet('type')}
        />
      </ScrollView>

      <View className="mt-2 flex-1">
        {transactionsQuery.isLoading ? (
          <View className="px-5 pt-2">
            <TransactionListSkeleton count={7} />
          </View>
        ) : transactionsQuery.isError ? (
          <ErrorState
            message="Gagal memuat transaksi. Periksa koneksi internet Anda."
            onRetry={() => void transactionsQuery.refetch()}
          />
        ) : (
          <FlatList
            testID="transactions-list"
            data={transactions}
            keyExtractor={(item) => item.id}
            contentContainerClassName="px-5 pb-48 pt-2"
            ItemSeparatorComponent={() => (
              <View className="h-px bg-slate-100 dark:bg-slate-800" />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="receipt-outline"
                title="Belum ada transaksi"
                description="Ubah filter atau tambahkan transaksi baru."
              />
            }
            renderItem={({ item }) => (
              <TransactionItem
                transaction={item}
                category={item.categoryId ? categoryById.get(item.categoryId) : undefined}
                onPress={() => openTransaction(item)}
              />
            )}
            onRefresh={() => void transactionsQuery.refetch()}
            refreshing={transactionsQuery.isRefetching}
            onEndReached={() => {
              if (transactionsQuery.hasNextPage && !transactionsQuery.isFetchingNextPage) {
                void transactionsQuery.fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              transactionsQuery.isFetchingNextPage ? (
                <View className="pt-2">
                  <TransactionListSkeleton count={2} />
                </View>
              ) : undefined
            }
          />
        )}
      </View>

      <Fab
        accessibilityLabel="Tambah transaksi"
        label="Transaksi"
        onPress={() => router.push('/transaction/new')}
      />

      <OptionSheet
        visible={activeSheet === 'period'}
        title="Filter Periode"
        options={[{ value: null, label: 'Semua Periode' }, ...periods.map((period) => ({ value: period.id, label: period.name }))]}
        selectedValue={periodId}
        onSelect={setPeriodId}
        onClose={() => setActiveSheet(null)}
      />

      <OptionSheet
        visible={activeSheet === 'category'}
        title="Filter Kategori"
        options={[
          { value: null, label: 'Semua Kategori' },
          ...categories.map((category) => ({ value: category.id, label: category.name })),
        ]}
        selectedValue={categoryId}
        onSelect={setCategoryId}
        onClose={() => setActiveSheet(null)}
      />

      <OptionSheet
        visible={activeSheet === 'type'}
        title="Filter Tipe"
        options={[
          { value: null, label: 'Semua Tipe' },
          { value: 'expense', label: 'Pengeluaran' },
          { value: 'income', label: 'Pemasukan' },
        ]}
        selectedValue={type}
        onSelect={(value) => setType(value as TransactionType | null)}
        onClose={() => setActiveSheet(null)}
      />
    </Screen>
  );
};

export default TransactionsScreen;
