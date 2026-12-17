import { describe, expect, it } from '@jest/globals';
import { ChartColors } from '@/lib/theme';
import { autoColorFor, hexToRgba, readableTextColor } from '@/lib/utils/color';

describe('hexToRgba', () => {
  it('mengubah hex 6 digit', () => {
    expect(hexToRgba('#10B981', 0.5)).toBe('rgba(16, 185, 129, 0.5)');
    expect(hexToRgba('10B981')).toBe('rgba(16, 185, 129, 1)');
  });

  it('mengubah hex 3 digit', () => {
    expect(hexToRgba('#abc', 0.2)).toBe('rgba(170, 187, 204, 0.2)');
  });

  it('membuang dua digit pertama pada hex 8 digit', () => {
    expect(hexToRgba('#FF10B981')).toBe('rgba(16, 185, 129, 1)');
  });

  it('melempar warna default untuk hex tidak valid', () => {
    expect(hexToRgba('#12345')).toBe('rgba(136, 136, 136, 1)');
    expect(hexToRgba('zzzzzz')).toBe('rgba(NaN, NaN, NaN, 1)');
  });
});

describe('readableTextColor', () => {
  it('memilih teks gelap untuk warna terang', () => {
    expect(readableTextColor('#FFFFFF')).toBe('#0F172A');
    expect(readableTextColor('#FBC338')).toBe('#0F172A');
  });

  it('memilih teks putih untuk warna gelap', () => {
    expect(readableTextColor('#0F172A')).toBe('#FFFFFF');
    expect(readableTextColor('#10B981')).toBe('#FFFFFF');
  });

  it('menangani hex 8 digit dan tidak valid', () => {
    expect(readableTextColor('#FF0F172A')).toBe('#FFFFFF');
    expect(readableTextColor('xyz')).toBe('#FFFFFF');
  });
});

describe('autoColorFor', () => {
  it('menghasilkan warna chart yang deterministik', () => {
    const color = autoColorFor('Makanan');
    expect(ChartColors).toContain(color);
    expect(autoColorFor('Makanan')).toBe(color);
  });

  it('membedakan nama berbeda', () => {
    expect(autoColorFor('Kopi')).not.toBe(autoColorFor('Transportasi'));
  });
});
