import { describe, expect, it } from '@jest/globals';
import { AppConfig, isSupabaseConfigured } from '@/lib/config';
import { readEnv } from '@/lib/env';

describe('AppConfig', () => {
  it('memiliki identitas aplikasi', () => {
    expect(AppConfig.appName).toBe('Dompetku');
    expect(AppConfig.scheme).toBe('dompetkurn');
    expect(AppConfig.requestTimeoutMs).toBe(15000);
  });

  it('membaca konfigurasi sebagai string', () => {
    expect(typeof AppConfig.supabaseUrl).toBe('string');
    expect(typeof AppConfig.supabaseKey).toBe('string');
    expect(typeof AppConfig.apiBaseUrl).toBe('string');
  });

  it('isSupabaseConfigured mengikuti url dan panjang key', () => {
    const expected =
      AppConfig.supabaseUrl.startsWith('http') && AppConfig.supabaseKey.length > 20;
    expect(isSupabaseConfigured).toBe(expected);
  });
});

describe('readEnv', () => {
  it('memakai fallback saat nilai undefined', () => {
    expect(readEnv('isi')).toBe('isi');
    expect(readEnv(undefined)).toBe('');
    expect(readEnv(undefined, 'cadangan')).toBe('cadangan');
    expect(readEnv('isi', 'cadangan')).toBe('isi');
  });
});
