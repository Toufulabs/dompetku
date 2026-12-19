export interface ProfileOption {
  value: string;
  label: string;
}

export const TIMEZONE_OPTIONS: ProfileOption[] = [
  { value: 'Asia/Jakarta', label: 'WIB - Asia/Jakarta' },
  { value: 'Asia/Makassar', label: 'WITA - Asia/Makassar' },
  { value: 'Asia/Jayapura', label: 'WIT - Asia/Jayapura' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore' },
  { value: 'UTC', label: 'UTC' },
];
