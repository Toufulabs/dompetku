import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
}

export const AppHeader = ({ title, subtitle, right, onBack }: AppHeaderProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row items-center gap-3 px-5 pb-3"
      style={{ paddingTop: insets.top + 6 }}
    >
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack}
          hitSlop={8}
          className="h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-slate-900"
        >
          <Ionicons name="chevron-back" size={20} color="#64748B" />
        </Pressable>
      ) : null}
      <View className="flex-1">
        <Text className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );
};
