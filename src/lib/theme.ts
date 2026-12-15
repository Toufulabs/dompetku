/**
 * Nilai warna untuk bagian yang TIDAK bisa memakai className:
 * SVG chart, StatusBar, dan style bawaan React Native.
 * Untuk komponen biasa tetap pakai class Tailwind (brand-500, income, expense, dst).
 */
export const Palette = {
  brand: '#10B981',
  brandStrong: '#059669',
  brandDeep: '#047857',
  brandSoft: '#D1FAE5',
  income: '#16A34A',
  incomeSoft: '#DCFCE7',
  incomeDark: '#4ADE80',
  expense: '#DC2626',
  expenseSoft: '#FEE2E2',
  expenseDark: '#F87171',
  warning: '#F59E0B',
  neutral: '#64748B',
  background: { light: '#F8FAFC', dark: '#0B1120' },
  surface: { light: '#FFFFFF', dark: '#111C2E' },
  border: { light: '#E2E8F0', dark: '#1E293B' },
  text: { light: '#0F172A', dark: '#F1F5F9' },
  muted: { light: '#64748B', dark: '#94A3B8' },
} as const;

/** Palet untuk chart & badge kategori (dipakai bergiliran). */
export const ChartColors = [
  '#10B981',
  '#3B82F6',
  '#A855F7',
  '#F59E0B',
  '#EC4899',
  '#06B6D4',
  '#6366F1',
  '#F97316',
  '#84CC16',
  '#64748B',
] as const;

/** Tinggi tab bar mengambang dan jarak minimalnya dari tepi bawah layar. */
export const TabBarHeight = 58;
export const TabBarBottomOffset = 10;

/** Bayangan kartu utama (dipakai lewat props style, bukan className). */
export const CardShadow = {
  shadowColor: '#0F172A',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.06,
  shadowRadius: 20,
  elevation: 3,
} as const;
