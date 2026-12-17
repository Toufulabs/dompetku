import { readEnv } from '@/lib/env';

export const AppConfig = {
  appName: 'Dompetku',
  scheme: 'dompetkurn',
  apiBaseUrl: readEnv(process.env.EXPO_PUBLIC_API_BASE_URL),
  requestTimeoutMs: 15_000,
  supabaseUrl: readEnv(process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabaseKey: readEnv(
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    readEnv(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
  ),
} as const;

export const isSupabaseConfiguredWith = (url: string, key: string): boolean =>
  url.startsWith('http') && key.length > 20;

export const isSupabaseConfigured = isSupabaseConfiguredWith(
  AppConfig.supabaseUrl,
  AppConfig.supabaseKey,
);
