import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui/badge';
import { hexToRgba } from '@/lib/utils/color';
import type { Category } from '@/types';

interface CategoryItemProps {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
}

export const CategoryItem = ({ category, onEdit, onDelete }: CategoryItemProps) => {
  const isIncome = category.type === 'income';
  const accent = isIncome ? '#16A34A' : category.color;

  return (
    <View className="flex-row items-center gap-3 py-3">
      <View
        className="h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: hexToRgba(accent, 0.14) }}
      >
        <Text className="text-base font-bold" style={{ color: accent }}>
          {category.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onEdit}
        className="flex-1 active:opacity-70"
      >
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            className="text-[15px] font-semibold text-slate-900 dark:text-slate-100"
          >
            {category.name}
          </Text>
          {category.isSystem ? <Badge label="Bawaan" tone="neutral" /> : null}
        </View>
        <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${category.name}`}
        onPress={onEdit}
        hitSlop={6}
        className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
      >
        <Ionicons name="pencil" size={15} color="#475569" />
      </Pressable>

      {category.isSystem ? (
        // Slot kosong: menjaga posisi ikon edit tetap sejajar di semua baris.
        <View className="h-9 w-9" />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hapus ${category.name}`}
          onPress={onDelete}
          hitSlop={6}
          className="h-9 w-9 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40"
        >
          <Ionicons name="trash-outline" size={15} color="#DC2626" />
        </Pressable>
      )}
    </View>
  );
};
