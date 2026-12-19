import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { DAY_NAMES, MONTH_NAMES, formatDate, parseDateOnly, toDateOnly } from '@/lib/utils/format';

interface BirthDatePickerSheetProps {
  visible: boolean;
  value: string | null;
  onSelect: (value: string) => void;
  onClose: () => void;
}

interface CalendarProps {
  value: string | null;
  onSelect: (value: string) => void;
  onClose: () => void;
}

const DEFAULT_VIEW_DATE = '2000-01-01';

const Calendar = ({ value, onSelect, onClose }: CalendarProps) => {
  const initial = parseDateOnly(value ?? DEFAULT_VIEW_DATE);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [mode, setMode] = useState<'calendar' | 'years'>('calendar');

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const currentYear = today.getFullYear();

  const days = useMemo(() => {
    const firstWeekday = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = Array.from({ length: firstWeekday }, () => null);
    for (let day = 1; day <= totalDays; day += 1) cells.push(day);
    return cells;
  }, [viewYear, viewMonth]);

  const decadeStart = Math.max(1900, Math.floor(viewYear / 10) * 10);
  const canPrevDecade = decadeStart > 1900;
  const canNextDecade = decadeStart + 10 <= currentYear;
  const years = useMemo(() => {
    const list: number[] = [];
    for (let year = decadeStart; year < decadeStart + 10; year += 1) list.push(year);
    return list;
  }, [decadeStart]);

  const shiftMonth = (offset: number) => {
    const next = new Date(viewYear, viewMonth + offset, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectedKey = value ?? '';

  if (mode === 'years') {
    return (
      <>
        <View className="mb-4 flex-row items-center justify-between">
          <Pressable
            accessibilityLabel="Dekade sebelumnya"
            disabled={!canPrevDecade}
            onPress={() => setViewYear(decadeStart - 10)}
            className={`h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 ${
              canPrevDecade ? '' : 'opacity-40'
            }`}
          >
            <Ionicons name="chevron-back" size={18} color="#64748B" />
          </Pressable>
          <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {decadeStart} - {Math.min(decadeStart + 9, currentYear)}
          </Text>
          <Pressable
            accessibilityLabel="Dekade berikutnya"
            disabled={!canNextDecade}
            onPress={() => setViewYear(decadeStart + 10)}
            className={`h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 ${
              canNextDecade ? '' : 'opacity-40'
            }`}
          >
            <Ionicons name="chevron-forward" size={18} color="#64748B" />
          </Pressable>
        </View>

        <View className="flex-row flex-wrap">
          {years.map((year) => {
            const isSelected = year === viewYear;
            const isFuture = year > currentYear;
            return (
              <View key={year} className="w-1/3 p-1">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Tahun ${year}`}
                  disabled={isFuture}
                  onPress={() => {
                    setViewYear(year);
                    setMode('calendar');
                  }}
                  className={`items-center rounded-xl py-2.5 ${
                    isSelected
                      ? 'bg-brand-500'
                      : isFuture
                        ? 'bg-slate-50 opacity-40 dark:bg-slate-800'
                        : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      isSelected ? 'text-white' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {year}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <View className="mt-4 flex-row gap-2">
          <Button
            label="Kembali ke kalender"
            variant="secondary"
            size="sm"
            onPress={() => setMode('calendar')}
          />
          {value ? (
            <Button
              label="Kosongkan"
              variant="secondary"
              size="sm"
              onPress={() => {
                onSelect('');
                onClose();
              }}
            />
          ) : null}
        </View>
      </>
    );
  }

  return (
    <>
      <View className="mb-4 flex-row items-center justify-between">
        <Pressable
          accessibilityLabel="Bulan sebelumnya"
          onPress={() => shiftMonth(-1)}
          className="h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <Ionicons name="chevron-back" size={18} color="#64748B" />
        </Pressable>
        <Pressable accessibilityLabel="Pilih tahun" onPress={() => setMode('years')}>
          <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Bulan berikutnya"
          onPress={() => shiftMonth(1)}
          className="h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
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
          const date = new Date(viewYear, viewMonth, day);
          const key = toDateOnly(date);
          const isSelected = key === selectedKey;
          const isFuture = date.getTime() > today.getTime();

          return (
            <View key={key} className="w-[14.28%] items-center py-0.5">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={formatDate(date)}
                disabled={isFuture}
                onPress={() => {
                  onSelect(key);
                  onClose();
                }}
                className={`h-10 w-10 items-center justify-center rounded-full ${
                  isSelected
                    ? 'bg-brand-500'
                    : isFuture
                      ? 'bg-transparent opacity-40'
                      : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-sm ${
                    isSelected ? 'font-bold text-white' : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      {value ? (
        <View className="mt-4 flex-row">
          <Button
            label="Kosongkan"
            variant="secondary"
            size="sm"
            onPress={() => {
              onSelect('');
              onClose();
            }}
          />
        </View>
      ) : null}
    </>
  );
};

export const BirthDatePickerSheet = ({
  visible,
  value,
  onSelect,
  onClose,
}: BirthDatePickerSheetProps) => (
  <BottomSheet
    visible={visible}
    title="Pilih Tanggal Lahir"
    subtitle={value ? formatDate(value) : 'Belum dipilih'}
    onClose={onClose}
  >
    <Calendar key={value ?? 'empty'} value={value} onSelect={onSelect} onClose={onClose} />
  </BottomSheet>
);
