import * as WebBrowser from 'expo-web-browser';
import { getOAuthCallbackUrl } from '@/lib/auth-redirect';
import { ApiError, toApiError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { AuthUser } from '@/types';
import type { User } from '@supabase/supabase-js';

/** User Supabase -> bentuk yang dipakai UI (metadata Google ikut dibaca). */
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

/** Ambil parameter dari query string maupun fragment (#access_token=...). */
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

/**
 * Login Google lewat browser sistem (PKCE).
 * Alurnya: buat URL OAuth -> buka auth session -> tukar `code` jadi sesi Supabase.
 */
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

  // Android: siapkan Chrome Custom Tab lebih dulu supaya halaman Google
  // tidak menggantung saat tab dibuka dalam keadaan dingin.
  await WebBrowser.warmUpAsync().catch(() => undefined);

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type === 'cancel' || result.type === 'dismiss') {
    throw new ApiError('Login dibatalkan.', 499, 'cancelled');
  }
  if (result.type !== 'success' || !result.url) {
    throw new ApiError('Login tidak selesai. Silakan ulangi.', 400, 'oauth_incomplete');
  }

  // Supabase bisa mengirim error lewat query/hash kalau provider menolak.
  const providerError = extractParam(result.url, 'error_description') ?? extractParam(result.url, 'error');
  if (providerError) {
    throw new ApiError(decodeURIComponent(providerError.replace(/\+/g, ' ')), 400, 'oauth_error');
  }

  const code = extractParam(result.url, 'code');
  if (code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) throw toApiError(exchangeError);
    return ensureUser();
  }

  // Sebagian penyedia mengembalikan token langsung di fragment.
  const accessToken = extractParam(result.url, 'access_token');
  const refreshToken = extractParam(result.url, 'refresh_token');
  if (!accessToken || !refreshToken) {
    // Penyebab paling sering: URL callback belum masuk allow list Supabase,
    // sehingga Supabase mengalihkan ke Site URL tanpa parameter sesi.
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

/** Dipakai store auth untuk ikut perubahan sesi (restore, login, logout). */
const onAuthStateChange = (callback: (user: AuthUser | null) => void) => {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(toAuthUser(session?.user ?? null));
  });
  return () => data.subscription.unsubscribe();
};

export const authService = {
  signInWithGoogle,
  signOut,
  getCurrentUser,
  onAuthStateChange,
};
