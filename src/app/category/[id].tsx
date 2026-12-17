import { useLocalSearchParams, useRouter } from 'expo-router';
import { CategoryForm } from '@/components/categories/category-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useCategories, useUpdateCategory } from '@/hooks/use-categories';
import type { Category, CategoryInput } from '@/types';

const EditCategoryScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const categoriesQuery = useCategories();
  const updateCategory = useUpdateCategory();
  const category = categoriesQuery.data?.find((item) => item.id === id) ?? null;

  const submitCategory = async (target: Category, input: CategoryInput) => {
    try {
      await updateCategory.mutateAsync({
        id: target.id,
        input: { name: input.name, color: input.color, icon: input.icon },
      });
      router.back();
    } catch {
    }
  };

  const renderBody = () => {
    if (categoriesQuery.isLoading) return <LoadingState message="Memuat kategori..." />;
    if (categoriesQuery.isError || !category) {
      return (
        <ErrorState
          message="Kategori tidak ditemukan atau gagal dimuat."
          onRetry={() => void categoriesQuery.refetch()}
        />
      );
    }
    return (
      <CategoryForm
        category={category}
        isSubmitting={updateCategory.isPending}
        onSubmit={(input) => submitCategory(category, input)}
      />
    );
  };

  return (
    <Screen>
      <AppHeader
        title="Edit Kategori"
        subtitle={
          category?.isSystem
            ? 'Kategori bawaan: hanya nama yang bisa diubah.'
            : 'Warna kategori dipilih otomatis.'
        }
        onBack={() => router.back()}
      />
      {renderBody()}
    </Screen>
  );
};

export default EditCategoryScreen;
