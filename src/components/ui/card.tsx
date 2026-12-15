import { View } from 'react-native';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

/** Permukaan putih dengan sudut besar, dipakai semua panel konten. */
export const Card = ({ children, className = '' }: CardProps) => (
  <View
    className={`rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}
  >
    {children}
  </View>
);
