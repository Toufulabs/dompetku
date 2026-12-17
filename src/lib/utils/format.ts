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

const groupThousands = (digits: string): string => {
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end));
  }
  return groups.join('.');
};

export const formatCurrency = (amount: number): string => {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = rounded < 0 ? '-' : '';
  const grouped = groupThousands(Math.abs(rounded).toString());
  return `${sign}Rp${grouped}`;
};

export const formatCompactCurrency = (amount: number): string => {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace('.', ',')} jt`;
  if (abs >= 10_000) return `${sign}Rp${Math.round(abs / 1_000)} rb`;
  return formatCurrency(amount);
};

export const parseCurrencyInput = (value: string): number => {
  const digits = value.replace(/[^\d]/g, '');
  return digits.length === 0 ? 0 : Number.parseInt(digits, 10);
};

export const formatAmountInput = (value: string): string => {
  const digits = value.replace(/[^\d]/g, '');
  if (digits.length === 0) return '';
  return groupThousands(digits);
};

export const formatDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${pad2(date.getDate())} ${SHORT_MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatMonthYear = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
};

export const toDateOnly = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const parseDateOnly = (value: string): Date => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
};

export const formatDayDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  const weekday = DAY_NAMES[(date.getDay() + 6) % 7];
  return `${weekday}, ${formatDate(date)}`;
};

export const formatPercent = (ratio: number): string =>
  `${(ratio * 100).toFixed(1).replace('.', ',')}%`;

export const pad2 = (value: number): string => value.toString().padStart(2, '0');
