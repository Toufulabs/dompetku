import '@/assets/css/nativewind.css';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ConfirmDialogHost } from '@/components/ui/confirm-dialog-host';
import { ToastHost } from '@/components/ui/toast-host';
import { UpdateDialogHost } from '@/components/ui/update-dialog-host';
import { useAuthBootstrap, useAuthReady } from '@/hooks/use-auth';
import { useIsDarkMode, useThemeSync } from '@/hooks/use-theme';
import { Palette } from '@/lib/theme';
import { AppProviders } from '@/providers/app-providers';

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 300, fade: true });

const AppShell = () => {
  useAuthBootstrap();
  useThemeSync();
  const isReady = useAuthReady();
  const isDark = useIsDarkMode();

  useEffect(() => {
    if (!isReady) return;
    const frame = requestAnimationFrame(() => {
      void SplashScreen.hideAsync();
    });
    return () => cancelAnimationFrame(frame);
  }, [isReady]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: isDark ? Palette.background.dark : Palette.background.light,
          },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="transaction/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="transaction/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="category/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="category/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="period/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="period/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
      </Stack>
      <ToastHost />
      <ConfirmDialogHost />
      <UpdateDialogHost />
    </>
  );
};

const RootLayout = () => (
  <AppProviders>
    <AppShell />
  </AppProviders>
);

export default RootLayout;
