import { useRouter } from 'expo-router';
import { CategoryForm } from '@/components/categories/category-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { useCreateCategory } from '@/hooks/use-categories';
import type { CategoryInput } from '@/types';

const NewCategoryScreen = () => {
  const router = useRouter();
  const createCategory = useCreateCategory();

  const handleSubmit = async (input: CategoryInput) => {
    try {
      await createCategory.mutateAsync(input);
      router.back();
    } catch {
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Kategori Baru"
        subtitle="Warna kategori dipilih otomatis."
        onBack={() => router.back()}
      />
      <CategoryForm
        category={null}
        isSubmitting={createCategory.isPending}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
};

export default NewCategoryScreen;
