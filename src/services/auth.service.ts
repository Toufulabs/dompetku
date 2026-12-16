import * as WebBrowser from 'expo-web-browser';
import { getOAuthCallbackUrl } from '@/lib/auth-redirect';
import { ApiError, toApiError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { AuthUser } from '@/types';
import type { User } from '@supabase/supabase-js';

export const toAuthUser = (user: User | null): AuthUser | null => {
  if (!user) return null;
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = metadata.full_name ?? metadata.name;
  const avatar = metadata.avatar_url ?? metadata.picture;
  const fallbackName = user.email?.split('@')[0] ?? 'Pengguna';

  return {
    id: user.id,
    email: user.email ?? '',
    displayName: typeof fullName === 'string' && fullName.length > 0 ? fullName : fallbackName,
    avatarUrl: typeof avatar === 'string' ? avatar : null,
  };
};

const extractParam = (url: string, key: string): string | null => {
  const parsed = new URL(url);
  const fromQuery = parsed.searchParams.get(key);
  if (fromQuery) return fromQuery;
  const fragment = parsed.hash.startsWith('#') ? parsed.hash.slice(1) : parsed.hash;
  if (!fragment) return null;
  return new URLSearchParams(fragment).get(key);
};

const ensureUser = async (): Promise<AuthUser> => {
  const { data } = await supabase.auth.getSession();
  const user = toAuthUser(data.session?.user ?? null);
  if (!user) {
    throw new ApiError('Sesi login tidak terbentuk. Silakan coba lagi.', 401, 'no_session');
  }
  return user;
};

let pendingCodeExchange: { code: string; promise: Promise<void> } | null = null;

const exchangeCodeForSession = (code: string): Promise<void> => {
  if (pendingCodeExchange?.code === code) {
    return pendingCodeExchange.promise;
  }

  const promise = supabase.auth
    .exchangeCodeForSession(code)
    .then(async ({ error }) => {
      if (!error) return;
      if (error.message.toLowerCase().includes('invalid flow state')) {
        const { data } = await supabase.auth.getSession();
        if (data.session) return;
      }
      throw toApiError(error);
    })
    .catch((error: unknown) => {
      pendingCodeExchange = null;
      throw error;
    });

  pendingCodeExchange = { code, promise };
  return promise;
};

const signInWithGoogle = async (): Promise<AuthUser> => {
  const redirectTo = getOAuthCallbackUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: { prompt: 'select_account' },
    },
  });

  if (error) throw toApiError(error);
  if (!data.url) throw new ApiError('URL login Google tidak tersedia.', 500, 'no_oauth_url');

  await WebBrowser.warmUpAsync().catch(() => undefined);

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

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
  if (code) {
    await exchangeCodeForSession(code);
    return ensureUser();
  }

  const accessToken = extractParam(result.url, 'access_token');
  const refreshToken = extractParam(result.url, 'refresh_token');
  if (!accessToken || !refreshToken) {
    throw new ApiError(
      `Login tidak mengembalikan sesi. Daftarkan URL "${redirectTo}" di Supabase → Authentication → URL Configuration → Redirect URLs.`,
      400,
      'missing_token',
    );
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (sessionError) throw toApiError(sessionError);
  return ensureUser();
};

const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw toApiError(error);
};

const getCurrentUser = async (): Promise<AuthUser | null> => {
  const { data } = await supabase.auth.getSession();
  return toAuthUser(data.session?.user ?? null);
};

const onAuthStateChange = (callback: (user: AuthUser | null) => void) => {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(toAuthUser(session?.user ?? null));
  });
  return () => data.subscription.unsubscribe();
};

export const authService = {
  exchangeCodeForSession,
  signInWithGoogle,
  signOut,
  getCurrentUser,
  onAuthStateChange,
};
