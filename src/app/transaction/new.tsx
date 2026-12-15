import { useRouter } from 'expo-router';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';

const NewTransactionScreen = () => {
  const router = useRouter();

  return (
    <Screen>
      <AppHeader title="Tambah Transaksi" onBack={() => router.back()} />
      <TransactionForm />
    </Screen>
  );
};

export default NewTransactionScreen;
