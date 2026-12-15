import { Redirect } from 'expo-router';
import { Screen } from '@/components/ui/screen';
import { LoadingState } from '@/components/ui/states';
import { useAuthReady, useCurrentUser } from '@/hooks/use-auth';

/** Gerbang awal: tunggu sesi tersimpan, lalu arahkan ke login atau dashboard. */
const IndexScreen = () => {
  const isReady = useAuthReady();
  const user = useCurrentUser();

  if (!isReady) {
    return (
      <Screen>
        <LoadingState message="Menyiapkan Dompetku..." />
      </Screen>
    );
  }

  return <Redirect href={user ? '/dashboard' : '/login'} />;
};

export default IndexScreen;