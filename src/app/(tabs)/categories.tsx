import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { View, Text } from 'react-native';
import { CategoryFormSheet } from '@/components/categories/category-form-sheet';
import { CategoryItem } from '@/components/categories/category-item';
import { PeriodFormSheet } from '@/components/periods/period-form-sheet';
import { PeriodItem } from '@/components/periods/period-item';
import { AppHeader } from '@/components/ui/app-header';
import { Card } from '@/components/ui/card';
import { Fab } from '@/components/ui/fab';
import { ScreenScroll } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/states';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '@/hooks/use-categories';
import { useCreatePeriod, useDeletePeriod, usePeriods, useUpdatePeriod } from '@/hooks/use-periods';
import { confirm } from '@/stores/confirm-store';
import type { Category, CategoryInput, Period, PeriodInput } from '@/types';

type TabKey = 'categories' | 'periods';

const TAB_OPTIONS: { value: TabKey; label: string }[] = [
  { value: 'categories', label: 'Kategori' },
  { value: 'periods', label: 'Periode' },
];

const ListSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <Card className="mx-5 px-4">
    {Array.from({ length: rows }, (_, index) => (
      <View key={index} className="flex-row items-center gap-3 py-3">
        <Skeleton className="h-11 w-11 rounded-2xl" />
        <View className="flex-1 gap-1.5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </View>
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </View>
    ))}
  </Card>
);

const CategoriesScreen = () => {
  const [tab, setTab] = useState<TabKey>('categories');
  const [categorySheetVisible, setCategorySheetVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [periodSheetVisible, setPeriodSheetVisible] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<Period | null>(null);

  const categoriesQuery = useCategories();
  const periodsQuery = usePeriods();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const createPeriod = useCreatePeriod();
  const updatePeriod = useUpdatePeriod();
  const deletePeriod = useDeletePeriod();

  const categories = categoriesQuery.data ?? [];
  const periods = periodsQuery.data ?? [];

  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategorySheetVisible(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategorySheetVisible(true);
  };

  const submitCategory = async (input: CategoryInput) => {
    try {
      if (editingCategory) {
        await updateCategory.mutateAsync({
          id: editingCategory.id,
          input: { name: input.name, color: input.color, icon: input.icon },
        });
      } else {
        await createCategory.mutateAsync(input);
      }
      setCategorySheetVisible(false);
    } catch {
    }
  };

  const removeCategory = async (category: Category) => {
    const confirmed = await confirm({
      title: 'Hapus Kategori?',
      message: `Kategori "${category.name}" akan dihapus. Kategori yang masih dipakai transaksi tidak dapat dihapus.`,
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deleteCategory.mutateAsync(category.id);
    } catch {
    }
  };

  const openCreatePeriod = () => {
    setEditingPeriod(null);
    setPeriodSheetVisible(true);
  };

  const openEditPeriod = (period: Period) => {
    setEditingPeriod(period);
    setPeriodSheetVisible(true);
  };

  const submitPeriod = async (input: PeriodInput) => {
    try {
      if (editingPeriod) {
        await updatePeriod.mutateAsync({ id: editingPeriod.id, input });
      } else {
        await createPeriod.mutateAsync(input);
      }
      setPeriodSheetVisible(false);
    } catch {
    }
  };

  const removePeriod = async (period: Period) => {
    const confirmed = await confirm({
      title: 'Hapus Periode?',
      message: `Periode "${period.name}" akan dihapus. Periode yang masih dipakai transaksi tidak dapat dihapus.`,
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deletePeriod.mutateAsync(period.id);
    } catch {
    }
  };

  const handleRefresh = () => {
    void categoriesQuery.refetch();
    void periodsQuery.refetch();
  };

  const renderCategories = () => {
    if (categoriesQuery.isLoading) return <ListSkeleton />;
    if (categoriesQuery.isError) {
      return (
        <ErrorState
          message="Gagal memuat kategori. Periksa koneksi internet Anda."
          onRetry={() => void categoriesQuery.refetch()}
        />
      );
    }
    if (categories.length === 0) {
      return (
        <Card className="mx-5">
          <EmptyState
            icon="pricetags-outline"
            title="Belum ada kategori"
            description="Tambahkan kategori pertama Anda."
          />
        </Card>
      );
    }
    return (
      <Card className="mx-5 px-4">
        {categories.map((category) => (
          <CategoryItem
            key={category.id}
            category={category}
            onEdit={() => openEditCategory(category)}
            onDelete={() => void removeCategory(category)}
          />
        ))}
      </Card>
    );
  };

  const renderPeriods = () => {
    if (periodsQuery.isLoading) return <ListSkeleton rows={3} />;
    if (periodsQuery.isError) {
      return (
        <ErrorState
          message="Gagal memuat periode."
          onRetry={() => void periodsQuery.refetch()}
        />
      );
    }
    if (periods.length === 0) {
      return (
        <Card className="mx-5">
          <EmptyState
            icon="calendar-outline"
            title="Belum ada periode"
            description="Tambahkan periode pertama Anda."
          />
        </Card>
      );
    }
    return (
      <Card className="mx-5 px-4">
        {periods.map((period) => (
          <PeriodItem
            key={period.id}
            period={period}
            onEdit={() => openEditPeriod(period)}
            onDelete={() => void removePeriod(period)}
          />
        ))}
      </Card>
    );
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <AppHeader title="Kelola Data" subtitle="Kategori & periode transaksi" />

      <View className="px-5">
        <SegmentedControl options={TAB_OPTIONS} value={tab} onChange={setTab} />
      </View>

      <ScreenScroll
        contentClassName="pt-4"
        refreshing={categoriesQuery.isRefetching || periodsQuery.isRefetching}
        onRefresh={handleRefresh}
      >
        {tab === 'categories' ? renderCategories() : renderPeriods()}

        <View className="mx-5 mt-6 flex-row items-start gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <Ionicons name="information-circle-outline" size={16} color="#94A3B8" />
          <Text className="flex-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {tab === 'categories'
              ? 'Kategori bawaan sistem hanya bisa diubah namanya. Kategori milik Anda bisa dihapus selama belum dipakai transaksi.'
              : 'Urutan periode menentukan posisi pada pilihan transaksi dan dashboard.'}
          </Text>
        </View>
      </ScreenScroll>

      <Fab
        accessibilityLabel={tab === 'categories' ? 'Tambah kategori' : 'Tambah periode'}
        label={tab === 'categories' ? 'Kategori' : 'Periode'}
        onPress={tab === 'categories' ? openCreateCategory : openCreatePeriod}
      />

      <CategoryFormSheet
        visible={categorySheetVisible}
        category={editingCategory}
        isSubmitting={createCategory.isPending || updateCategory.isPending}
        onClose={() => setCategorySheetVisible(false)}
        onSubmit={submitCategory}
      />

      <PeriodFormSheet
        visible={periodSheetVisible}
        period={editingPeriod}
        defaultSortOrder={periods.length + 1}
        isSubmitting={createPeriod.isPending || updatePeriod.isPending}
        onClose={() => setPeriodSheetVisible(false)}
        onSubmit={submitPeriod}
      />
    </View>
  );
};

export default CategoriesScreen;
