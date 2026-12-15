import { Redirect } from 'expo-router';
import { useAuthReady, useCurrentUser } from '@/hooks/use-auth';

const IndexScreen = () => {
  const isReady = useAuthReady();
  const user = useCurrentUser();

  if (!isReady) return null;

  return <Redirect href={user ? '/dashboard' : '/login'} />;
};

export default IndexScreen;
