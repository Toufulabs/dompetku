import { describe, expect, it } from '@jest/globals';
import { compareVersions, isNewerVersion, normalizeVersion } from '@/lib/version';

describe('version', () => {
  it('menormalkan prefix v dan spasi', () => {
    expect(normalizeVersion('  v1.3.13 ')).toBe('1.3.13');
    expect(normalizeVersion('1.3.13')).toBe('1.3.13');
  });

  it('membandingkan versi secara numerik', () => {
    expect(compareVersions('v1.3.13', '1.3.9')).toBe(1);
    expect(compareVersions('1.3.9', '1.3.13')).toBe(-1);
    expect(compareVersions('1.3', '1.3.0')).toBe(0);
    expect(compareVersions('1.3.0', '1.3')).toBe(0);
    expect(compareVersions('1.3.0-beta', '1.3.0')).toBe(0);
    expect(compareVersions('1.x', '1.0')).toBe(0);
    expect(compareVersions('v2.0.0', '1.9.9')).toBe(1);
  });

  it('menentukan versi lebih baru', () => {
    expect(isNewerVersion('v1.4.0', '1.3.13')).toBe(true);
    expect(isNewerVersion('1.3.13', '1.3.13')).toBe(false);
    expect(isNewerVersion('1.3.12', '1.3.13')).toBe(false);
  });
});
