import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import type { Period } from '@/types';

interface PeriodItemProps {
  period: Period;
  onEdit: () => void;
  onDelete: () => void;
}

export const PeriodItem = ({ period, onEdit, onDelete }: PeriodItemProps) => (
  <View className="flex-row items-center gap-3 py-3">
    <View className="h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
      <Text className="text-sm font-bold text-slate-600 dark:text-slate-300">
        {period.sortOrder}
      </Text>
    </View>

    <Pressable accessibilityRole="button" onPress={onEdit} className="flex-1 active:opacity-70">
      <Text numberOfLines={1} className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
        {period.name}
      </Text>
      <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        Mengelompokkan transaksi
      </Text>
    </Pressable>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${period.name}`}
      onPress={onEdit}
      hitSlop={6}
      className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
    >
      <Ionicons name="pencil" size={15} color="#64748B" />
    </Pressable>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Hapus ${period.name}`}
      onPress={onDelete}
      hitSlop={6}
      className="h-9 w-9 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40"
    >
      <Ionicons name="trash-outline" size={15} color="#DC2626" />
    </Pressable>
  </View>
);
