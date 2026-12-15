import { RefreshControl, ScrollView, View } from 'react-native';
import type { ReactNode } from 'react';

interface ScreenProps {
  children: ReactNode;
  className?: string;
}

/** Latar dasar semua layar (sekali tempat untuk warna background). */
export const Screen = ({ children, className = '' }: ScreenProps) => (
  <View className={`flex-1 bg-slate-50 dark:bg-slate-950 ${className}`}>{children}</View>
);

interface ScreenScrollProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Ruang ekstra di bawah supaya konten tidak tertutup tab bar mengambang. */
  hasTabBar?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/** Layar berisi konten panjang yang bisa di-scroll. */
export const ScreenScroll = ({
  children,
  className = '',
  contentClassName = '',
  hasTabBar = true,
  refreshing = false,
  onRefresh,
}: ScreenScrollProps) => (
  <ScrollView
    className={`flex-1 bg-slate-50 dark:bg-slate-950 ${className}`}
    contentContainerClassName={`${hasTabBar ? 'pb-48' : 'pb-10'} ${contentClassName}`}
    showsVerticalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
    refreshControl={
      onRefresh ? (
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />
      ) : undefined
    }
  >
    {children}
  </ScrollView>
);
