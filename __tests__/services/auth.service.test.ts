import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '@/lib/supabase';
import { authService, toAuthUser } from '@/services/auth.service';
import type { User } from '@supabase/supabase-js';

jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      signInWithOAuth: jest.fn(),
      exchangeCodeForSession: jest.fn(),
      setSession: jest.fn(),
      signOut: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}));

jest.mock('@/lib/auth-redirect', () => ({
  getOAuthCallbackUrl: jest.fn(() => 'dompetkurn://auth/callback'),
}));

const auth = supabase.auth as unknown as {
  getSession: jest.Mock<(...args: any[]) => any>;
  signInWithOAuth: jest.Mock<(...args: any[]) => any>;
  exchangeCodeForSession: jest.Mock<(...args: any[]) => any>;
  setSession: jest.Mock<(...args: any[]) => any>;
  signOut: jest.Mock<(...args: any[]) => any>;
  onAuthStateChange: jest.Mock<(...args: any[]) => any>;
};
const openAuthSessionAsync = WebBrowser.openAuthSessionAsync as unknown as jest.Mock<(...args: any[]) => any>;
const warmUpAsync = WebBrowser.warmUpAsync as unknown as jest.Mock<(...args: any[]) => any>;

const user = {
  id: 'u1',
  email: 'wildan@example.com',
  user_metadata: { full_name: 'Wildan Fathir', avatar_url: 'https://avatar.test/a.png' },
} as unknown as User;

const sessionResult = { data: { session: { access_token: 'tok', user } } };

describe('toAuthUser', () => {
  it('mengembalikan null untuk user null', () => {
    expect(toAuthUser(null)).toBeNull();
  });

  it('memetakan metadata lengkap', () => {
    expect(toAuthUser(user)).toEqual({
      id: 'u1',
      email: 'wildan@example.com',
      displayName: 'Wildan Fathir',
      avatarUrl: 'https://avatar.test/a.png',
    });
  });

  it('memakai name/picture dan fallback email', () => {
    const named = { ...user, user_metadata: { name: 'Nama', picture: 'http://p' } } as unknown as User;
    expect(toAuthUser(named)).toMatchObject({ displayName: 'Nama', avatarUrl: 'http://p' });

    const fallback = { id: 'u2', email: 'budi@example.com' } as unknown as User;
    expect(toAuthUser(fallback)).toMatchObject({
      displayName: 'budi',
      avatarUrl: null,
      email: 'budi@example.com',
    });

    const anonymous = { id: 'u3', email: null, user_metadata: null } as unknown as User;
    expect(toAuthUser(anonymous)).toMatchObject({
      displayName: 'Pengguna',
      email: '',
      avatarUrl: null,
    });
  });
});

describe('exchangeCodeForSession', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('menukar kode sekali untuk panggilan ganda dengan kode sama', async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    const first = authService.exchangeCodeForSession('code-dedupe');
    const second = authService.exchangeCodeForSession('code-dedupe');
    await expect(Promise.all([first, second])).resolves.toEqual([undefined, undefined]);
    expect(auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);

    await authService.exchangeCodeForSession('code-dedupe');
    expect(auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  });

  it('menganggap sukses bila flow state invalid tetapi sesi sudah ada', async () => {
    auth.exchangeCodeForSession.mockResolvedValue({
      error: { message: 'invalid flow state, no valid flow state found' },
    });
    auth.getSession.mockResolvedValue(sessionResult);
    await expect(authService.exchangeCodeForSession('code-flow-ok')).resolves.toBeUndefined();
  });

  it('melempar error bila flow state invalid tanpa sesi', async () => {
    auth.exchangeCodeForSession.mockResolvedValue({
      error: { message: 'Invalid Flow State!' },
    });
    auth.getSession.mockResolvedValue({ data: { session: null } });
    await expect(authService.exchangeCodeForSession('code-flow-fail')).rejects.toMatchObject({
      message: 'Invalid Flow State!',
    });
  });

  it('melempar error lain dan mereset cache kode', async () => {
    auth.exchangeCodeForSession.mockResolvedValueOnce({ error: { message: 'boom' } });
    await expect(authService.exchangeCodeForSession('code-err')).rejects.toMatchObject({
      message: 'boom',
    });
    auth.exchangeCodeForSession.mockResolvedValueOnce({ error: null });
    await expect(authService.exchangeCodeForSession('code-err')).resolves.toBeUndefined();
    expect(auth.exchangeCodeForSession).toHaveBeenCalledTimes(2);
  });
});

describe('signInWithGoogle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    warmUpAsync.mockResolvedValue(undefined);
    auth.signInWithOAuth.mockResolvedValue({ data: { url: 'https://oauth.test/auth' }, error: null });
    auth.getSession.mockResolvedValue(sessionResult);
  });

  it('melempar error dari signInWithOAuth', async () => {
    auth.signInWithOAuth.mockResolvedValue({ data: {}, error: { message: 'oauth down' } });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({ message: 'oauth down' });
  });

  it('melempar bila URL oauth tidak ada', async () => {
    auth.signInWithOAuth.mockResolvedValue({ data: {}, error: null });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({
      message: 'URL login Google tidak tersedia.',
    });
  });

  it('melempar cancelled saat ditutup', async () => {
    openAuthSessionAsync.mockResolvedValue({ type: 'cancel' });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({
      message: 'Login dibatalkan.',
      code: 'cancelled',
    });
    openAuthSessionAsync.mockResolvedValue({ type: 'dismiss' });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({ code: 'cancelled' });
  });

  it('melempar oauth_incomplete bila tidak sukses', async () => {
    openAuthSessionAsync.mockResolvedValue({ type: 'locked' });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({ code: 'oauth_incomplete' });
    openAuthSessionAsync.mockResolvedValue({ type: 'success', url: '' });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({ code: 'oauth_incomplete' });
  });

  it('melempar error dari provider', async () => {
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?error_description=Access+denied',
    });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({
      message: 'Access denied',
      code: 'oauth_error',
    });

    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?error=access_denied',
    });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({
      message: 'access_denied',
    });
  });

  it('menukar code dan mengembalikan user', async () => {
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?code=code-signin',
    });
    auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    const result = await authService.signInWithGoogle();
    expect(result.displayName).toBe('Wildan Fathir');
    expect(auth.exchangeCodeForSession).toHaveBeenCalledWith('code-signin');
  });

  it('meski warmUpAsync gagal tetap lanjut', async () => {
    warmUpAsync.mockRejectedValue(new Error('warmup'));
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?code=code-warmup',
    });
    auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    await expect(authService.signInWithGoogle()).resolves.toMatchObject({ id: 'u1' });
  });

  it('memakai token dari fragment URL', async () => {
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback#access_token=at&refresh_token=rt',
    });
    auth.setSession.mockResolvedValue({ error: null });
    const result = await authService.signInWithGoogle();
    expect(result.id).toBe('u1');
    expect(auth.setSession).toHaveBeenCalledWith({
      access_token: 'at',
      refresh_token: 'rt',
    });
  });

  it('melempar bila setSession gagal', async () => {
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback#access_token=at&refresh_token=rt',
    });
    auth.setSession.mockResolvedValue({ error: { message: 'session gagal' } });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({ message: 'session gagal' });
  });

  it('melempar missing_token bila URL tanpa code/token', async () => {
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?foo=bar',
    });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({ code: 'missing_token' });
  });

  it('melempar no_session bila sesi tidak terbentuk', async () => {
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?code=code-no-session',
    });
    auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    auth.getSession.mockResolvedValue({ data: { session: null } });
    await expect(authService.signInWithGoogle()).rejects.toMatchObject({
      message: 'Sesi login tidak terbentuk. Silakan coba lagi.',
      code: 'no_session',
    });
  });
});

describe('signOut, getCurrentUser, onAuthStateChange', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('signOut sukses dan gagal', async () => {
    auth.signOut.mockResolvedValueOnce({ error: null });
    await expect(authService.signOut()).resolves.toBeUndefined();
    auth.signOut.mockResolvedValueOnce({ error: { message: 'gagal keluar' } });
    await expect(authService.signOut()).rejects.toMatchObject({ message: 'gagal keluar' });
  });

  it('getCurrentUser mengembalikan user atau null', async () => {
    auth.getSession.mockResolvedValueOnce(sessionResult);
    await expect(authService.getCurrentUser()).resolves.toMatchObject({ id: 'u1' });
    auth.getSession.mockResolvedValueOnce({ data: { session: null } });
    await expect(authService.getCurrentUser()).resolves.toBeNull();
  });

  it('onAuthStateChange meneruskan user dan mengembalikan unsubscribe', () => {
    const unsubscribe = jest.fn();
    let listener: (event: string, session: { user: User } | null) => void = () => undefined;
    auth.onAuthStateChange.mockImplementation((callback: typeof listener) => {
      listener = callback;
      return { data: { subscription: { unsubscribe } } };
    });

    const callback = jest.fn();
    const stop = authService.onAuthStateChange(callback);

    listener('SIGNED_IN', { user });
    expect(callback).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'u1' }));
    listener('SIGNED_OUT', null);
    expect(callback).toHaveBeenLastCalledWith(null);

    stop();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
