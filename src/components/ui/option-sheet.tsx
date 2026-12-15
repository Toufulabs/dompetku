import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';

export interface SheetOption {
  /** null dipakai untuk pilihan "semua". */
  value: string | null;
  label: string;
}

interface OptionSheetProps {
  visible: boolean;
  title: string;
  options: SheetOption[];
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
  onClose: () => void;
}

/** Daftar pilihan tunggal di dalam bottom sheet. */
export const OptionSheet = ({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: OptionSheetProps) => (
  <BottomSheet visible={visible} title={title} onClose={onClose}>
    <ScrollView className="max-h-96" showsVerticalScrollIndicator={false}>
      {options.map((option, index) => {
        const isSelected = option.value === selectedValue;
        const isLast = index === options.length - 1;
        return (
          <Pressable
            key={option.value ?? 'all'}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              onSelect(option.value);
              onClose();
            }}
            className={`flex-row items-center justify-between py-3 ${
              isLast ? '' : 'border-b border-slate-100 dark:border-slate-800'
            }`}
          >
            <Text
              className={`text-[15px] ${
                isSelected
                  ? 'font-semibold text-brand-600 dark:text-brand-400'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {option.label}
            </Text>
            {isSelected ? (
              <View>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  </BottomSheet>
);
