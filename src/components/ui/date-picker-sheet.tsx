import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { DAY_NAMES, MONTH_NAMES, formatDate, toDateOnly } from '@/lib/utils/format';

interface DatePickerSheetProps {
  visible: boolean;
  value: Date;
  onSelect: (date: Date) => void;
  onClose: () => void;
}

interface CalendarProps {
  value: Date;
  onSelect: (date: Date) => void;
  onClose: () => void;
}

/** Grid kalender; state bulan dimulai dari tanggal terpilih saat dibuka. */
const Calendar = ({ value, onSelect, onClose }: CalendarProps) => {
  const [viewYear, setViewYear] = useState(value.getFullYear());
  const [viewMonth, setViewMonth] = useState(value.getMonth());

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const days = useMemo(() => {
    const firstWeekday = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = Array.from({ length: firstWeekday }, () => null);
    for (let day = 1; day <= totalDays; day += 1) cells.push(day);
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (offset: number) => {
    const next = new Date(viewYear, viewMonth + offset, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const pickQuick = (offset: number) => {
    onSelect(new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset));
    onClose();
  };

  const selectedKey = toDateOnly(value);
  const todayKey = toDateOnly(today);

  return (
    <>
      <View className="mb-4 flex-row items-center justify-between">
        <Pressable
          accessibilityLabel="Bulan sebelumnya"
          onPress={() => shiftMonth(-1)}
          className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <Ionicons name="chevron-back" size={18} color="#64748B" />
        </Pressable>
        <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </Text>
        <Pressable
          accessibilityLabel="Bulan berikutnya"
          onPress={() => shiftMonth(1)}
          className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <Ionicons name="chevron-forward" size={18} color="#64748B" />
        </Pressable>
      </View>

      <View className="mb-1 flex-row">
        {DAY_NAMES.map((day) => (
          <Text
            key={day}
            className="flex-1 text-center text-[11px] font-semibold uppercase text-slate-400"
          >
            {day}
          </Text>
        ))}
      </View>

      <View className="flex-row flex-wrap">
        {days.map((day, index) => {
          if (day === null) {
            return <View key={`empty-${index}`} className="h-10 w-[14.28%]" />;
          }
          const key = toDateOnly(new Date(viewYear, viewMonth, day));
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;

          return (
            <View key={key} className="w-[14.28%] items-center py-0.5">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={formatDate(new Date(viewYear, viewMonth, day))}
                onPress={() => {
                  onSelect(new Date(viewYear, viewMonth, day));
                  onClose();
                }}
                className={`h-9 w-9 items-center justify-center rounded-full ${
                  isSelected
                    ? 'bg-brand-500'
                    : isToday
                      ? 'bg-brand-50 dark:bg-brand-900/40'
                      : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-sm ${
                    isSelected
                      ? 'font-bold text-white'
                      : isToday
                        ? 'font-semibold text-brand-700 dark:text-brand-300'
                        : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View className="mt-4 flex-row gap-2">
        <Button label="Hari ini" variant="secondary" size="sm" onPress={() => pickQuick(0)} />
        <Button label="Kemarin" variant="secondary" size="sm" onPress={() => pickQuick(1)} />
      </View>
    </>
  );
};

/** Kalender sederhana (tanpa dependensi native) untuk memilih tanggal. */
export const DatePickerSheet = ({ visible, value, onSelect, onClose }: DatePickerSheetProps) => (
  <BottomSheet
    visible={visible}
    title="Pilih Tanggal"
    subtitle={formatDate(value)}
    onClose={onClose}
  >
    {visible ? <Calendar value={value} onSelect={onSelect} onClose={onClose} /> : null}
  </BottomSheet>
);
