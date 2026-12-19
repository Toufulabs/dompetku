export const normalizeVersion = (value: string): string => value.trim().replace(/^v/i, '');

const parseVersion = (value: string): number[] =>
  normalizeVersion(value)
    .split('-')[0]
    .split('.')
    .map((part) => {
      const parsed = Number.parseInt(part, 10);
      return Number.isNaN(parsed) ? 0 : parsed;
    });

export const compareVersions = (left: string, right: string): number => {
  const a = parseVersion(left);
  const b = parseVersion(right);
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    const diff = (a[index] ?? 0) - (b[index] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
};

export const isNewerVersion = (latest: string, current: string): boolean =>
  compareVersions(latest, current) > 0;
