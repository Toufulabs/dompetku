import { Redirect, Tabs } from 'expo-router';
import { AppTabBar } from '@/components/ui/tab-bar';
import { useAuthReady, useCurrentUser } from '@/hooks/use-auth';
import { useIsDarkMode } from '@/hooks/use-theme';
import { Palette } from '@/lib/theme';

/** Empat menu utama dengan tab bar mengambang. */
const TabsLayout = () => {
  const isDark = useIsDarkMode();
  const isReady = useAuthReady();
  const user = useCurrentUser();

  // Halaman bertab hanya untuk pengguna yang sudah login.
  if (!isReady) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: isDark ? Palette.background.dark : Palette.background.light },
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transaksi' }} />
      <Tabs.Screen name="categories" options={{ title: 'Kategori' }} />
      <Tabs.Screen name="settings" options={{ title: 'Akun' }} />
    </Tabs>
  );
};

export default TabsLayout;
