import { describe, expect, it } from '@jest/globals';
import { AppConfig, isSupabaseConfigured, isSupabaseConfiguredWith } from '@/lib/config';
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
    expect(typeof isSupabaseConfigured).toBe('boolean');
  });
});

describe('isSupabaseConfiguredWith', () => {
  it('true bila url http dan key cukup panjang', () => {
    expect(isSupabaseConfiguredWith('https://abc.supabase.co', 'k'.repeat(21))).toBe(true);
    expect(isSupabaseConfiguredWith('http://localhost:54321', 'k'.repeat(21))).toBe(true);
  });

  it('false bila url bukan http atau key pendek', () => {
    expect(isSupabaseConfiguredWith('ftp://abc', 'k'.repeat(21))).toBe(false);
    expect(isSupabaseConfiguredWith('', 'k'.repeat(21))).toBe(false);
    expect(isSupabaseConfiguredWith('https://abc.supabase.co', 'pendek')).toBe(false);
    expect(isSupabaseConfiguredWith('https://abc.supabase.co', 'k'.repeat(20))).toBe(false);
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
