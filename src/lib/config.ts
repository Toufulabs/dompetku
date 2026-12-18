import { readEnv } from '@/lib/env';

export const AppConfig = {
  appName: 'Dompetku',
  scheme: 'dompetkurn',
  apiBaseUrl: readEnv(process.env.EXPO_PUBLIC_API_BASE_URL),
  requestTimeoutMs: 15_000,
} as const;

export const isApiConfiguredWith = (url: string): boolean => url.trim().length > 0;

export const isApiConfigured = isApiConfiguredWith(AppConfig.apiBaseUrl);
