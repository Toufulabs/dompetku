import { Pressable, ScrollView, Text } from 'react-native';
import type { Period } from '@/types';

interface PeriodPickerProps {
  periods: Period[];
  activeId: string | null;
  onSelect: (periodId: string) => void;
}

/** Pemilih periode berbentuk pill horizontal. */
export const PeriodPicker = ({ periods, activeId, onSelect }: PeriodPickerProps) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    className="flex-grow-0"
    contentContainerClassName="items-center gap-2 px-5"
  >
    {periods.map((period) => {
      const isActive = period.id === activeId;
      return (
        <Pressable
          key={period.id}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          onPress={() => onSelect(period.id)}
          className={`rounded-full px-4 py-2 ${
            isActive ? 'bg-slate-900 dark:bg-slate-100' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              isActive ? 'text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {period.name}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);
