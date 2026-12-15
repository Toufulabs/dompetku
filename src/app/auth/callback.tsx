import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { LoadingState } from '@/components/ui/states';
import { supabase } from '@/lib/supabase';

/**
 * Titik masuk deep link OAuth (exp://host/--/auth/callback?code=...).
 * Dibutuhkan saat Expo Go membuka ulang aplikasi dari browser, sehingga
 * pertukaran `code` tidak tertangkap oleh promise openAuthSessionAsync.
 */
const AuthCallbackScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const completeSignIn = async () => {
      const providerError = params.error_description;
      if (providerError) {
        if (isMounted) setErrorMessage(providerError);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.replace('/dashboard');
        return;
      }

      if (!params.code) {
        if (isMounted) {
          setErrorMessage(
            'Tidak ada kode login pada URL callback. Coba masuk lagi dari halaman login.',
          );
        }
        return;
      }

      const { error } = await supabase.auth.exchangeCodeForSession(params.code);
      if (error) {
        if (isMounted) setErrorMessage(error.message);
        return;
      }
      router.replace('/dashboard');
    };

    void completeSignIn();

    return () => {
      isMounted = false;
    };
  }, [params.code, params.error_description, router]);

  if (!errorMessage) {
    return (
      <Screen>
        <LoadingState message="Menyelesaikan login..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <View className="flex-1 items-center justify-center gap-4 px-8">
        <Text className="text-center text-2xl font-bold text-slate-900 dark:text-slate-100">
          Login gagal
        </Text>
        <Text className="text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
          {errorMessage}
        </Text>
        <Button label="Kembali ke Login" onPress={() => router.replace('/login')} />
      </View>
    </Screen>
  );
};

export default AuthCallbackScreen;
