import * as WebBrowser from 'expo-web-browser';
import { apiClient } from '@/lib/api/client';
import { getOAuthCallbackUrl } from '@/lib/auth-redirect';
import { AppConfig } from '@/lib/config';
import { ApiError } from '@/lib/errors';
import { tokenStore } from '@/lib/token-store';
import type { AuthUser, ProfileInput } from '@/types';

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

type AuthListener = (user: AuthUser | null) => void;

const listeners = new Set<AuthListener>();

const emitAuthChange = (user: AuthUser | null): void => {
  listeners.forEach((listener) => listener(user));
};

const extractParam = (url: string, key: string): string | null => {
  const parsed = new URL(url);
  const fromQuery = parsed.searchParams.get(key);
  if (fromQuery) return fromQuery;
  const fragment = parsed.hash.startsWith('#') ? parsed.hash.slice(1) : parsed.hash;
  if (!fragment) return null;
  return new URLSearchParams(fragment).get(key);
};

let pendingExchange: { code: string; promise: Promise<AuthUser> } | null = null;

const exchangeLoginCode = (code: string): Promise<AuthUser> => {
  if (pendingExchange?.code === code) {
    return pendingExchange.promise;
  }

  const promise = apiClient
    .post<TokenResponse>('/api/v1/auth/exchange', { code }, { withAuth: false })
    .then(async (data) => {
      await tokenStore.setTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      emitAuthChange(data.user);
      return data.user;
    })
    .catch((error: unknown) => {
      pendingExchange = null;
      throw error;
    });

  pendingExchange = { code, promise };
  return promise;
};

const signInWithGoogle = async (): Promise<AuthUser> => {
  const baseUrl = AppConfig.apiBaseUrl.replace(/\/$/, '');
  if (!baseUrl) {
    throw new ApiError('Alamat server API belum diatur.', 500, 'api_not_configured');
  }

  const redirectUri = getOAuthCallbackUrl();
  const startUrl = `${baseUrl}/api/v1/auth/google/start?redirect_uri=${encodeURIComponent(redirectUri)}`;

  await WebBrowser.warmUpAsync().catch(() => undefined);

  const result = await WebBrowser.openAuthSessionAsync(startUrl, redirectUri);

  if (result.type === 'cancel' || result.type === 'dismiss') {
    throw new ApiError('Login dibatalkan.', 499, 'cancelled');
  }
  if (result.type !== 'success' || !result.url) {
    throw new ApiError('Login tidak selesai. Silakan ulangi.', 400, 'oauth_incomplete');
  }

  const providerError = extractParam(result.url, 'error_description') ?? extractParam(result.url, 'error');
  if (providerError) {
    throw new ApiError(decodeURIComponent(providerError.replace(/\+/g, ' ')), 400, 'oauth_error');
  }

  const code = extractParam(result.url, 'code');
  if (!code) {
    throw new ApiError(
      `Login tidak mengembalikan kode. Pastikan URL "${redirectUri}" diizinkan di server.`,
      400,
      'missing_code',
    );
  }

  return exchangeLoginCode(code);
};

const signOut = async (): Promise<void> => {
  const accessToken = await tokenStore.getAccessToken();
  const refreshToken = await tokenStore.getRefreshToken();

  try {
    if (accessToken) {
      await apiClient.post<void>(
        '/api/v1/auth/logout',
        refreshToken ? { refreshToken } : undefined,
      );
    }
  } catch {
  } finally {
    await tokenStore.clear();
    emitAuthChange(null);
  }
};

const updateProfile = async (input: ProfileInput): Promise<AuthUser> => {
  const user = await apiClient.patch<AuthUser>('/api/v1/me', input);
  emitAuthChange(user);
  return user;
};

const getCurrentUser = async (): Promise<AuthUser | null> => {
  const accessToken = await tokenStore.getAccessToken();
  if (!accessToken) return null;

  try {
    return await apiClient.get<AuthUser>('/api/v1/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await tokenStore.clear();
      return null;
    }
    throw error;
  }
};

const onAuthStateChange = (callback: AuthListener) => {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
};

export const authService = {
  exchangeLoginCode,
  signInWithGoogle,
  signOut,
  getCurrentUser,
  updateProfile,
  onAuthStateChange,
};
