import { Redirect } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useAuthReady, useCurrentUser } from '@/hooks/use-auth';

const IndexScreen = () => {
  const isReady = useAuthReady();
  const user = useCurrentUser();

  useEffect(() => {
    if (!isReady) return;
    const frame = requestAnimationFrame(() => {
      void SplashScreen.hideAsync();
    });
    return () => cancelAnimationFrame(frame);
  }, [isReady]);

  if (!isReady) return null;

  return <Redirect href={user ? '/dashboard' : '/login'} />;
};

export default IndexScreen;
