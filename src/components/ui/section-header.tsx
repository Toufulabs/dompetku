import { Text, View } from 'react-native';
import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  action?: ReactNode;
  className?: string;
}

export const SectionHeader = ({ title, action, className = '' }: SectionHeaderProps) => (
  <View className={`mb-3 flex-row items-center justify-between ${className}`}>
    <Text className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</Text>
    {action}
  </View>
);
