import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { SplashView } from '@/components/ui/splash-view';
import { useAuthReady, useCurrentUser } from '@/hooks/use-auth';

/** Lama splash ditahan supaya animasi logo tidak terpotong. */
const SPLASH_MIN_MS = 1400;

/** Gerbang awal: tampilkan splash, lalu arahkan ke login atau dashboard. */
const IndexScreen = () => {
  const isReady = useAuthReady();
  const user = useCurrentUser();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), SPLASH_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!isReady || !splashDone) return <SplashView />;

  return <Redirect href={user ? '/dashboard' : '/login'} />;
};

export default IndexScreen;
