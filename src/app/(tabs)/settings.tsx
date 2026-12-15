import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { Image, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/app-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenScroll } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useCurrentUser, useSignOut } from '@/hooks/use-auth';
import { useThemeMode } from '@/hooks/use-theme';
import { isSupabaseConfigured } from '@/lib/config';
import { confirm } from '@/stores/confirm-store';
import type { ThemeMode } from '@/types';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Sistem' },
];

const SettingsScreen = () => {
  const user = useCurrentUser();
  const signOut = useSignOut();
  const { themeMode, setThemeMode } = useThemeMode();

  const handleSignOut = async () => {
    const confirmed = await confirm({
      title: 'Keluar?',
      message: 'Data di server tetap aman dan tersinkron saat Anda login kembali.',
      confirmLabel: 'Keluar',
      destructive: true,
    });
    if (!confirmed) return;
    signOut.mutate();
  };

  const initial = user?.displayName?.charAt(0)?.toUpperCase() ?? 'D';

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <AppHeader title="Pengaturan" subtitle="Akun & preferensi aplikasi" />

      <ScreenScroll>
        <Card className="mx-5 flex-row items-center gap-4 p-5">
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} className="h-16 w-16 rounded-full" />
          ) : (
            <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/40">
              <Text className="text-2xl font-bold text-brand-700 dark:text-brand-300">
                {initial}
              </Text>
            </View>
          )}
          <View className="flex-1">
            <Text numberOfLines={1} className="text-base font-bold text-slate-900 dark:text-slate-100">
              {user?.displayName ?? 'Pengguna Dompetku'}
            </Text>
            <Text numberOfLines={1} className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {user?.email && user.email.length > 0 ? user.email : 'Belum masuk dengan Google'}
            </Text>
            <View className="mt-2 flex-row">
              <Badge label="Login Google" tone="brand" />
            </View>
          </View>
        </Card>

        <View className="mt-7 px-5">
          <SectionHeader title="Preferensi" />
          <Card className="p-5">
            <Text className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Tema tampilan
            </Text>
            <SegmentedControl
              options={THEME_OPTIONS}
              value={themeMode}
              onChange={setThemeMode}
              className="border border-slate-200 dark:border-slate-700"
            />
            <Text className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Mode Sistem mengikuti pengaturan tema perangkat Anda.
            </Text>
          </Card>
        </View>

        <View className="mt-7 px-5">
          <SectionHeader title="Tentang" />
          <Card className="px-5">
            <View className="flex-row items-center justify-between border-b border-slate-100 py-4 dark:border-slate-800">
              <Text className="text-sm text-slate-600 dark:text-slate-300">Versi aplikasi</Text>
              <Text className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {Constants.expoConfig?.version ?? '1.0.0'}
              </Text>
            </View>
            <View className="flex-row items-center justify-between py-4">
              <Text className="text-sm text-slate-600 dark:text-slate-300">Koneksi Supabase</Text>
              <Badge
                label={isSupabaseConfigured ? 'Terhubung' : 'Belum diatur'}
                tone={isSupabaseConfigured ? 'income' : 'expense'}
              />
            </View>
          </Card>
        </View>

        <View className="mt-7 px-5">
          <Button
            label="Keluar"
            variant="dangerOutline"
            size="lg"
            fullWidth
            isLoading={signOut.isPending}
            onPress={handleSignOut}
            icon={<Ionicons name="log-out-outline" size={18} color="#DC2626" />}
          />
          <Text className="mt-3 text-center text-xs text-slate-400">
            Dompetku · dibuat dengan Expo & Supabase
          </Text>
        </View>
      </ScreenScroll>
    </View>
  );
};

export default SettingsScreen;
