import { useRouter } from 'expo-router';
import { PeriodForm } from '@/components/periods/period-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { useCreatePeriod, usePeriods } from '@/hooks/use-periods';
import type { PeriodInput } from '@/types';

const NewPeriodScreen = () => {
  const router = useRouter();
  const periodsQuery = usePeriods();
  const createPeriod = useCreatePeriod();
  const periods = periodsQuery.data ?? [];

  const handleSubmit = async (input: PeriodInput) => {
    try {
      await createPeriod.mutateAsync(input);
      router.back();
    } catch {
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Periode Baru"
        subtitle="Periode dipakai untuk mengelompokkan transaksi."
        onBack={() => router.back()}
      />
      <PeriodForm
        period={null}
        defaultSortOrder={periods.length + 1}
        isSubmitting={createPeriod.isPending}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
};

export default NewPeriodScreen;
