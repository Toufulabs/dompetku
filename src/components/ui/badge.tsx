import { Text, View } from 'react-native';

interface BadgeProps {
  label: string;
  tone?: 'neutral' | 'brand' | 'income' | 'expense';
}

const TONE_CLASS: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'bg-slate-100 dark:bg-slate-800',
  brand: 'bg-brand-50 dark:bg-brand-900/40',
  income: 'bg-emerald-50 dark:bg-emerald-900/40',
  expense: 'bg-red-50 dark:bg-red-900/40',
};

const TEXT_CLASS: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'text-slate-600 dark:text-slate-300',
  brand: 'text-brand-700 dark:text-brand-300',
  income: 'text-emerald-700 dark:text-emerald-300',
  expense: 'text-red-700 dark:text-red-300',
};

export const Badge = ({ label, tone = 'neutral' }: BadgeProps) => (
  <View className={`rounded-full px-2.5 py-1 ${TONE_CLASS[tone]}`}>
    <Text className={`text-[11px] font-semibold ${TEXT_CLASS[tone]}`}>{label}</Text>
  </View>
);
