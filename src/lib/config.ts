export const AppConfig = {
  appName: 'Dompetku',
  scheme: 'dompetkurn',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
  requestTimeoutMs: 15_000,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseKey:
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
    '',
} as const;

export const isSupabaseConfigured =
  AppConfig.supabaseUrl.startsWith('http') && AppConfig.supabaseKey.length > 20;
