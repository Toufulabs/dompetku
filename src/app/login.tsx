import logo from '@/assets/images/logo.png';
import { Button } from '@/components/ui/button';
import { useCurrentUser, useSignIn } from '@/hooks/use-auth';
import { useIsDarkMode } from '@/hooks/use-theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FEATURES = [
  { icon: 'wallet-outline', label: 'Catat pemasukan & pengeluaran harian' },
  { icon: 'pie-chart-outline', label: 'Ringkasan otomatis per periode' },
  { icon: 'cloud-done-outline', label: 'Tersinkron dengan akun Google Anda' },
] as const;

const LoginScreen = () => {
  const router = useRouter();
  const signIn = useSignIn();
  const user = useCurrentUser();
  const isDark = useIsDarkMode();

  // Setelah OAuth berhasil (atau kalau sesi masih aktif), masuk dashboard.
  useEffect(() => {
    if (user) router.replace('/dashboard');
  }, [user, router]);

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <LinearGradient
        colors={isDark ? ['#064E3B', '#0B1120', '#0B1120'] : ['#D1FAE5', '#ECFDF5', '#F8FAFC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 288 }}
      />
      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-7 py-10"
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center">
            <Image source={logo} style={{ width: 144, height: 144 }} resizeMode="contain" />
            <Text className="mt-4 text-center text-sm leading-6 text-slate-600 dark:text-slate-300">
              Catat, atur, dan pantau keuangan bulananmu dengan mudah dan rapi.
            </Text>
          </View>

          <View className="mt-9 gap-3">
            {FEATURES.map((feature) => (
              <View key={feature.label} className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-900">
                  <Ionicons name={feature.icon} size={17} color="#059669" />
                </View>
                <Text className="flex-1 text-sm text-slate-700 dark:text-slate-300">
                  {feature.label}
                </Text>
              </View>
            ))}
          </View>

          <View className="mt-10 gap-3">
            <Button
              label={signIn.isPending ? 'Sedang masuk...' : 'Masuk dengan Google'}
              onPress={() => signIn.mutate()}
              isLoading={signIn.isPending}
              size="lg"
              fullWidth
              icon={<Ionicons name="logo-google" size={18} color="#FFFFFF" />}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default LoginScreen;
