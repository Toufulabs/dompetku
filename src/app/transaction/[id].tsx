import { useLocalSearchParams, useRouter } from 'expo-router';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useTransaction } from '@/hooks/use-transactions';

const EditTransactionScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const transactionQuery = useTransaction(id ?? null);

  const renderBody = () => {
    if (transactionQuery.isLoading) return <LoadingState message="Memuat transaksi..." />;
    if (transactionQuery.isError || !transactionQuery.data) {
      return (
        <ErrorState
          message="Transaksi tidak ditemukan atau gagal dimuat."
          onRetry={() => void transactionQuery.refetch()}
        />
      );
    }
    return <TransactionForm transaction={transactionQuery.data} />;
  };

  return (
    <Screen>
      <AppHeader title="Edit Transaksi" onBack={() => router.back()} />
      {renderBody()}
    </Screen>
  );
};

export default EditTransactionScreen;
