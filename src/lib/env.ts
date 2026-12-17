export const readEnv = (value: string | undefined, fallback = ''): string =>
  value ?? fallback;
