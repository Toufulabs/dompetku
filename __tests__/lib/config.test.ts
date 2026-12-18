import { describe, expect, it } from '@jest/globals';
import { AppConfig, isApiConfigured, isApiConfiguredWith } from '@/lib/config';
import { readEnv } from '@/lib/env';

describe('AppConfig', () => {
  it('memiliki identitas aplikasi', () => {
    expect(AppConfig.appName).toBe('Dompetku');
    expect(AppConfig.scheme).toBe('dompetkurn');
    expect(AppConfig.requestTimeoutMs).toBe(15000);
  });

  it('membaca konfigurasi sebagai string', () => {
    expect(typeof AppConfig.apiBaseUrl).toBe('string');
  });

  it('isApiConfigured mengikuti apiBaseUrl', () => {
    expect(isApiConfigured).toBe(isApiConfiguredWith(AppConfig.apiBaseUrl));
  });
});

describe('isApiConfiguredWith', () => {
  it('true bila url berisi', () => {
    expect(isApiConfiguredWith('http://localhost:5000')).toBe(true);
    expect(isApiConfiguredWith('  http://10.0.2.2:5000  ')).toBe(true);
  });

  it('false bila url kosong atau spasi', () => {
    expect(isApiConfiguredWith('')).toBe(false);
    expect(isApiConfiguredWith('   ')).toBe(false);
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
