import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import type { ReactNode } from 'react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState = ({ message = 'Memuat data...' }: LoadingStateProps) => (
  <View className="flex-1 items-center justify-center gap-3 py-16">
    <ActivityIndicator size="large" color="#10B981" />
    <Text className="text-sm text-slate-500 dark:text-slate-400">{message}</Text>
  </View>
);

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  action?: ReactNode;
}

export const EmptyState = ({
  title,
  description,
  icon = 'file-tray-outline',
  action,
}: EmptyStateProps) => (
  <View className="items-center justify-center gap-3 px-6 py-12">
    <View className="h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
      <Ionicons name={icon} size={28} color="#94A3B8" />
    </View>
    <Text className="text-center text-base font-semibold text-slate-700 dark:text-slate-200">
      {title}
    </Text>
    {description ? (
      <Text className="text-center text-sm leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </Text>
    ) : null}
    {action ? <View className="mt-2">{action}</View> : null}
  </View>
);

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => (
  <View className="items-center justify-center gap-4 px-6 py-12">
    <View className="h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40">
      <Ionicons name="alert-circle-outline" size={30} color="#DC2626" />
    </View>
    <Text className="text-center text-sm leading-5 text-slate-600 dark:text-slate-300">
      {message}
    </Text>
    {onRetry ? <Button label="Coba Lagi" variant="secondary" size="sm" onPress={onRetry} /> : null}
  </View>
);
