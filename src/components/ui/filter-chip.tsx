import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

interface FilterChipProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  isActive?: boolean;
  onPress: () => void;
}

/** Chip pembuka pilihan filter (periode, kategori, tipe). */
export const FilterChip = ({ label, icon, isActive = false, onPress }: FilterChipProps) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    className={`shrink-0 flex-row items-center gap-1 rounded-full border px-3 py-1.5 ${
      isActive
        ? 'border-brand-500 bg-brand-50 dark:border-brand-500 dark:bg-brand-900/40'
        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
    }`}
  >
    {icon ? (
      <Ionicons name={icon} size={12} color={isActive ? '#059669' : '#94A3B8'} />
    ) : null}
    <Text
      className={`text-[13px] font-medium ${
        isActive ? 'text-brand-700 dark:text-brand-300' : 'text-slate-600 dark:text-slate-300'
      }`}
    >
      {label}
    </Text>
    <View>
      <Ionicons name="chevron-down" size={12} color={isActive ? '#059669' : '#94A3B8'} />
    </View>
  </Pressable>
);
