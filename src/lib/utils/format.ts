/** Nama bulan Indonesia, index 0 = Januari. */
export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export const DAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

/** Format Rupiah tanpa desimal: 1250000 -> "Rp1.250.000". */
export const formatCurrency = (amount: number): string => {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = rounded < 0 ? '-' : '';
  const grouped = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp${grouped}`;
};

/** Format ringkas untuk kartu sempit: 1250000 -> "1,3 jt". */
export const formatCompactCurrency = (amount: number): string => {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace('.', ',')} jt`;
  if (abs >= 10_000) return `${sign}Rp${Math.round(abs / 1_000)} rb`;
  return formatCurrency(amount);
};

/** Hanya menerima digit dari input pengguna: "Rp 25.000" -> 25000. */
export const parseCurrencyInput = (value: string): number => {
  const digits = value.replace(/[^\d]/g, '');
  return digits.length === 0 ? 0 : Number.parseInt(digits, 10);
};

/** Menampilkan angka dengan pemisah ribuan saat mengetik. */
export const formatAmountInput = (value: string): string => {
  const digits = value.replace(/[^\d]/g, '');
  if (digits.length === 0) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/** "2026-01-05" atau Date -> "05 Jan 2026". */
export const formatDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${pad2(date.getDate())} ${SHORT_MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
};

/** "2026-01-05" atau Date -> "Januari 2026". */
export const formatMonthYear = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
};

/** Date -> "2026-01-05" (format kolom `date` Postgres, tanpa geser zona waktu). */
export const toDateOnly = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

/**
 * "2026-01-05" -> Date lokal tengah malam.
 * Sengaja tidak pakai new Date(string) karena itu dibaca sebagai UTC
 * sehingga tanggal bisa mundur satu hari di zona waktu negatif.
 */
export const parseDateOnly = (value: string): Date => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
};

/** Nama hari singkat + tanggal: "Sen, 05 Jan 2026". */
export const formatDayDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  const weekday = DAY_NAMES[(date.getDay() + 6) % 7];
  return `${weekday}, ${formatDate(date)}`;
};

/** Persentase dengan satu desimal: 0.4321 -> "43,2%". */
export const formatPercent = (ratio: number): string =>
  `${(ratio * 100).toFixed(1).replace('.', ',')}%`;

export const pad2 = (value: number): string => value.toString().padStart(2, '0');
