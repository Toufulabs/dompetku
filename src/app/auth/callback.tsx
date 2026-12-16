import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { LoadingState } from '@/components/ui/states';
import { errorMessage as toMessage } from '@/lib/errors';
import { authService } from '@/services/auth.service';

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

      const currentUser = await authService.getCurrentUser();
      if (currentUser) {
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

      try {
        await authService.exchangeCodeForSession(params.code);
      } catch (error) {
        if (isMounted) setErrorMessage(toMessage(error));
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
