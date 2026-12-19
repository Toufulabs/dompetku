import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as WebBrowser from 'expo-web-browser';
import { apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/errors';
import { tokenStore } from '@/lib/token-store';
import { authService } from '@/services/auth.service';
import { makeUser } from '../test-utils/fixtures';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

jest.mock('@/lib/token-store', () => ({
  tokenStore: {
    getAccessToken: jest.fn(),
    getRefreshToken: jest.fn(),
    setTokens: jest.fn(),
    clear: jest.fn(),
  },
}));

let mockApiBaseUrl = 'https://api.test/';

jest.mock('@/lib/config', () => ({
  AppConfig: {
    get apiBaseUrl() {
      return mockApiBaseUrl;
    },
  },
}));

jest.mock('@/lib/auth-redirect', () => ({
  getOAuthCallbackUrl: jest.fn(() => 'dompetkurn://auth/callback'),
}));

const getMock = jest.mocked(apiClient.get);
const postMock = jest.mocked(apiClient.post);
const patchMock = jest.mocked(apiClient.patch);
const getAccessToken = jest.mocked(tokenStore.getAccessToken);
const getRefreshToken = jest.mocked(tokenStore.getRefreshToken);
const setTokens = jest.mocked(tokenStore.setTokens);
const clearTokens = jest.mocked(tokenStore.clear);
const openAuthSessionAsync = WebBrowser.openAuthSessionAsync as unknown as jest.Mock<(...args: any[]) => any>;
const warmUpAsync = WebBrowser.warmUpAsync as unknown as jest.Mock<(...args: any[]) => any>;

const user = makeUser();
const tokenResponse = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  user,
};

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockApiBaseUrl = 'https://api.test/';
    warmUpAsync.mockResolvedValue(undefined);
    getAccessToken.mockResolvedValue('access-1');
    getRefreshToken.mockResolvedValue('refresh-1');
    getMock.mockResolvedValue(user as never);
    postMock.mockResolvedValue(tokenResponse as never);
    openAuthSessionAsync.mockResolvedValue({
      type: 'success',
      url: 'dompetkurn://auth/callback?code=login-code',
    });
  });

  describe('exchangeLoginCode', () => {
    it('menukar kode, menyimpan token, dan memberi tahu listener', async () => {
      const listener = jest.fn();
      const unsubscribe = authService.onAuthStateChange(listener);

      await expect(authService.exchangeLoginCode('code-1')).resolves.toEqual(user);
      expect(postMock).toHaveBeenCalledWith(
        '/api/v1/auth/exchange',
        { code: 'code-1' },
        { withAuth: false },
      );
      expect(setTokens).toHaveBeenCalledWith({
        accessToken: 'access-1',
        refreshToken: 'refresh-1',
      });
      expect(listener).toHaveBeenCalledWith(user);

      unsubscribe();
      await authService.exchangeLoginCode('code-2');
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('mendedupe panggilan dengan kode sama', async () => {
      const first = authService.exchangeLoginCode('code-dedupe');
      const second = authService.exchangeLoginCode('code-dedupe');
      await expect(Promise.all([first, second])).resolves.toEqual([user, user]);
      expect(postMock).toHaveBeenCalledTimes(1);
    });

    it('mereset cache kode saat gagal', async () => {
      postMock.mockRejectedValueOnce(new ApiError('boom', 400));
      await expect(authService.exchangeLoginCode('code-retry')).rejects.toMatchObject({
        message: 'boom',
      });
      postMock.mockResolvedValueOnce(tokenResponse as never);
      await expect(authService.exchangeLoginCode('code-retry')).resolves.toEqual(user);
      expect(postMock).toHaveBeenCalledTimes(2);
    });
  });

  describe('updateProfile', () => {
    it('mengirim PATCH /me dan memberi tahu listener', async () => {
      const updated = makeUser({ displayName: 'Nama Baru' });
      patchMock.mockResolvedValue(updated as never);
      const listener = jest.fn();
      const unsubscribe = authService.onAuthStateChange(listener);

      const input = {
        displayName: 'Nama Baru',
        phoneNumber: '081234567890',
        birthDate: '1995-08-17',
        timezone: 'Asia/Jakarta',
        currency: 'IDR',
      };
      await expect(authService.updateProfile(input)).resolves.toEqual(updated);
      expect(patchMock).toHaveBeenCalledWith('/api/v1/me', input);
      expect(listener).toHaveBeenCalledWith(updated);
      unsubscribe();
    });
  });

  describe('signInWithGoogle', () => {
    it('membuka URL start backend lalu menukar kode', async () => {
      const result = await authService.signInWithGoogle();
      expect(result).toEqual(user);
      expect(openAuthSessionAsync).toHaveBeenCalledWith(
        'https://api.test/api/v1/auth/google/start?redirect_uri=dompetkurn%3A%2F%2Fauth%2Fcallback',
        'dompetkurn://auth/callback',
      );
      expect(postMock).toHaveBeenCalledWith(
        '/api/v1/auth/exchange',
        { code: 'login-code' },
        { withAuth: false },
      );
    });

    it('melempar error bila api base url kosong', async () => {
      mockApiBaseUrl = '';
      await expect(authService.signInWithGoogle()).rejects.toMatchObject({
        message: 'Alamat server API belum diatur.',
        code: 'api_not_configured',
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

    it('melempar missing_code bila URL tanpa kode', async () => {
      openAuthSessionAsync.mockResolvedValue({
        type: 'success',
        url: 'dompetkurn://auth/callback?foo=bar',
      });
      await expect(authService.signInWithGoogle()).rejects.toMatchObject({ code: 'missing_code' });
    });

    it('membaca kode dari fragment URL dan warmUp gagal tetap lanjut', async () => {
      warmUpAsync.mockRejectedValue(new Error('warmup'));
      openAuthSessionAsync.mockResolvedValue({
        type: 'success',
        url: 'dompetkurn://auth/callback#code=fragment-code',
      });
      await expect(authService.signInWithGoogle()).resolves.toEqual(user);
      expect(postMock).toHaveBeenCalledWith(
        '/api/v1/auth/exchange',
        { code: 'fragment-code' },
        { withAuth: false },
      );
    });
  });

  describe('signOut', () => {
    it('memanggil backend lalu membersihkan token dan memberi tahu listener', async () => {
      const listener = jest.fn();
      const unsubscribe = authService.onAuthStateChange(listener);
      postMock.mockResolvedValue(undefined as never);

      await authService.signOut();

      expect(postMock).toHaveBeenCalledWith('/api/v1/auth/logout', { refreshToken: 'refresh-1' });
      expect(clearTokens).toHaveBeenCalled();
      expect(listener).toHaveBeenCalledWith(null);
      unsubscribe();
    });

    it('tetap logout lokal saat tidak ada token atau server gagal', async () => {
      getAccessToken.mockResolvedValueOnce(null);
      await authService.signOut();
      expect(postMock).not.toHaveBeenCalled();
      expect(clearTokens).toHaveBeenCalled();

      getAccessToken.mockResolvedValueOnce('access-1');
      getRefreshToken.mockResolvedValueOnce(null);
      postMock.mockRejectedValueOnce(new Error('network'));
      await authService.signOut();
      expect(postMock).toHaveBeenLastCalledWith('/api/v1/auth/logout', undefined);
      expect(clearTokens).toHaveBeenCalledTimes(2);
    });
  });

  describe('getCurrentUser', () => {
    it('mengembalikan null saat tidak ada token', async () => {
      getAccessToken.mockResolvedValue(null);
      await expect(authService.getCurrentUser()).resolves.toBeNull();
      expect(getMock).not.toHaveBeenCalled();
    });

    it('mengambil user dari /me', async () => {
      await expect(authService.getCurrentUser()).resolves.toEqual(user);
      expect(getMock).toHaveBeenCalledWith('/api/v1/me');
    });

    it('membersihkan token dan null saat 401', async () => {
      getMock.mockRejectedValueOnce(new ApiError('expired', 401));
      await expect(authService.getCurrentUser()).resolves.toBeNull();
      expect(clearTokens).toHaveBeenCalled();
    });

    it('melempar ulang error non-401', async () => {
      getMock.mockRejectedValueOnce(new ApiError('server down', 500));
      await expect(authService.getCurrentUser()).rejects.toMatchObject({ status: 500 });
    });
  });
});
