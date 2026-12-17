import { beforeEach, describe, expect, it, jest } from '@jest/globals';

const mockAppState = {
  listener: null as ((state: string) => void) | null,
};

const mockCreateClient = jest.fn<(...args: unknown[]) => unknown>(() => ({
  auth: {
    startAutoRefresh: jest.fn(),
    stopAutoRefresh: jest.fn(),
  },
}));

const mockPolyfill = jest.fn();

jest.mock('@react-native-async-storage/async-storage', () => ({ default: {} }));
jest.mock('react-native-url-polyfill/auto', () => ({}));
jest.mock('expo-standard-web-crypto', () => ({ polyfillWebCrypto: () => mockPolyfill() }));
jest.mock('@supabase/supabase-js', () => ({ createClient: (...args: unknown[]) => mockCreateClient(...args) }));
jest.mock('react-native', () => ({
  AppState: {
    addEventListener: jest.fn((_event: string, callback: (state: string) => void) => {
      mockAppState.listener = callback;
      return { remove: jest.fn() };
    }),
  },
}));

describe('supabase client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAppState.listener = null;
  });

  it('memakai kredensial dari config saat terkonfigurasi', () => {
    let supabaseModule: { supabase: { auth: { startAutoRefresh: jest.Mock; stopAutoRefresh: jest.Mock } } } | null =
      null;
    jest.isolateModules(() => {
      jest.doMock('@/lib/config', () => ({
        AppConfig: {
          supabaseUrl: 'https://project.supabase.co',
          supabaseKey: 'public-anon-key',
        },
        isSupabaseConfigured: true,
      }));
      supabaseModule = require('@/lib/supabase');
    });

    expect(mockPolyfill).toHaveBeenCalled();
    expect(mockCreateClient).toHaveBeenCalledWith(
      'https://project.supabase.co',
      'public-anon-key',
      expect.objectContaining({
        auth: expect.objectContaining({
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
          flowType: 'pkce',
        }),
      }),
    );
    expect(mockAppState.listener).not.toBeNull();

    const auth = supabaseModule!.supabase.auth;
    mockAppState.listener?.('active');
    expect(auth.startAutoRefresh).toHaveBeenCalled();
    mockAppState.listener?.('background');
    expect(auth.stopAutoRefresh).toHaveBeenCalled();
  });

  it('memakai fallback lokal saat belum terkonfigurasi', () => {
    jest.isolateModules(() => {
      jest.doMock('@/lib/config', () => ({
        AppConfig: { supabaseUrl: '', supabaseKey: '' },
        isSupabaseConfigured: false,
      }));
      require('@/lib/supabase');
    });

    expect(mockCreateClient).toHaveBeenCalledWith(
      'http://localhost:54321',
      'dompetku-placeholder-anon-key',
      expect.any(Object),
    );
  });
});
