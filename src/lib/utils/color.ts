import { ChartColors } from '@/lib/theme';

/** "#RRGGBB" atau "#AARRGGBB" -> rgba() dengan alpha opsional. */
export const hexToRgba = (hex: string, alpha = 1): string => {
  const cleaned = hex.replace('#', '').trim();
  const normalized =
    cleaned.length === 8
      ? cleaned.slice(2)
      : cleaned.length === 3
        ? cleaned
            .split('')
            .map((char) => char + char)
            .join('')
        : cleaned;
  if (normalized.length !== 6) return `rgba(136, 136, 136, ${alpha})`;
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

/** Warna teks yang kontras di atas warna latar tertentu. */
export const readableTextColor = (hex: string): string => {
  const cleaned = hex.replace('#', '').trim();
  const normalized = cleaned.length === 8 ? cleaned.slice(2) : cleaned;
  if (normalized.length !== 6) return '#FFFFFF';
  const red = Number.parseInt(normalized.slice(0, 2), 16) / 255;
  const green = Number.parseInt(normalized.slice(2, 4), 16) / 255;
  const blue = Number.parseInt(normalized.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.6 ? '#0F172A' : '#FFFFFF';
};

/**
 * Warna otomatis untuk kategori baru (fitur lama memilih warna sendiri).
 * Hash sederhana supaya nama yang sama selalu dapat warna yang sama.
 */
export const autoColorFor = (name: string): string => {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % ChartColors.length;
  }
  return ChartColors[hash];
};
