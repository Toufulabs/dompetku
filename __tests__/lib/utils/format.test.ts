import { describe, expect, it } from '@jest/globals';
import {
  formatAmountInput,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatDayDate,
  formatMonthYear,
  formatPercent,
  pad2,
  parseCurrencyInput,
  parseDateOnly,
  toDateOnly,
} from '@/lib/utils/format';

describe('formatCurrency', () => {
  it('mengelompokkan ribuan dengan titik', () => {
    expect(formatCurrency(0)).toBe('Rp0');
    expect(formatCurrency(999)).toBe('Rp999');
    expect(formatCurrency(1000)).toBe('Rp1.000');
    expect(formatCurrency(1234567)).toBe('Rp1.234.567');
  });

  it('menangani nilai negatif dan pecahan', () => {
    expect(formatCurrency(-1234567.4)).toBe('-Rp1.234.567');
    expect(formatCurrency(1500.6)).toBe('Rp1.501');
  });

  it('menganggap nilai tidak valid sebagai nol', () => {
    expect(formatCurrency(Number.NaN)).toBe('Rp0');
    expect(formatCurrency(Number.POSITIVE_INFINITY)).toBe('Rp0');
  });
});

describe('formatCompactCurrency', () => {
  it('memakai satuan M, jt, rb', () => {
    expect(formatCompactCurrency(2_500_000_000)).toBe('Rp2,5 M');
    expect(formatCompactCurrency(-1_250_000)).toBe('-Rp1,3 jt');
    expect(formatCompactCurrency(15_400)).toBe('Rp15 rb');
    expect(formatCompactCurrency(9_999)).toBe('Rp9.999');
  });
});

describe('input nominal', () => {
  it('parseCurrencyInput mengambil digit saja', () => {
    expect(parseCurrencyInput('Rp 12.345')).toBe(12345);
    expect(parseCurrencyInput('abc')).toBe(0);
  });

  it('formatAmountInput mengelompokkan digit', () => {
    expect(formatAmountInput('')).toBe('');
    expect(formatAmountInput('1234')).toBe('1.234');
    expect(formatAmountInput('1a2b3c4d5')).toBe('12.345');
  });
});

describe('tanggal', () => {
  it('parseDateOnly membuat Date lokal', () => {
    const date = parseDateOnly('2026-12-15T10:00:00Z');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(11);
    expect(date.getDate()).toBe(15);
  });

  it('parseDateOnly memakai default bulan/hari', () => {
    const date = parseDateOnly('2026');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(0);
    expect(date.getDate()).toBe(1);
  });

  it('toDateOnly memformat YYYY-MM-DD', () => {
    expect(toDateOnly(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('formatDate dan formatMonthYear menerima string atau Date', () => {
    expect(formatDate('2026-12-15')).toBe('15 Des 2026');
    expect(formatDate(new Date(2026, 0, 5))).toBe('05 Jan 2026');
    expect(formatMonthYear('2026-12-15')).toBe('Desember 2026');
    expect(formatMonthYear(new Date(2026, 4, 1))).toBe('Mei 2026');
  });

  it('formatDayDate menampilkan nama hari', () => {
    expect(formatDayDate('2026-12-15')).toBe('Sel, 15 Des 2026');
    expect(formatDayDate(new Date(2026, 11, 20))).toBe('Min, 20 Des 2026');
  });
});

describe('utilitas kecil', () => {
  it('pad2 menambah nol di depan', () => {
    expect(pad2(5)).toBe('05');
    expect(pad2(12)).toBe('12');
  });

  it('formatPercent memakai koma desimal', () => {
    expect(formatPercent(0.398)).toBe('39,8%');
    expect(formatPercent(0)).toBe('0,0%');
  });
});
