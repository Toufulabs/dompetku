import { useCallback, useEffect, useRef } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import type { Period } from '@/types';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';

interface PeriodPickerProps {
  periods: Period[];
  activeId: string | null;
  onSelect: (periodId: string) => void;
}

interface ChipLayout {
  x: number;
  width: number;
}

export const PeriodPicker = ({ periods, activeId, onSelect }: PeriodPickerProps) => {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const layoutsRef = useRef<Record<string, ChipLayout>>({});
  const viewportWidthRef = useRef(0);
  const contentWidthRef = useRef(0);

  const scrollToPeriod = useCallback((periodId: string | null, animated: boolean) => {
    if (!periodId) return;
    const layout = layoutsRef.current[periodId];
    const scrollView = scrollRef.current;
    if (!layout || !scrollView || viewportWidthRef.current === 0) return;
    const maxX = Math.max(contentWidthRef.current - viewportWidthRef.current, 0);
    const centered = layout.x + layout.width / 2 - viewportWidthRef.current / 2;
    scrollView.scrollTo({ x: Math.min(Math.max(centered, 0), maxX), animated });
  }, []);

  useEffect(() => {
    scrollToPeriod(activeId, true);
  }, [activeId, scrollToPeriod]);

  const handleViewportLayout = (event: LayoutChangeEvent) => {
    viewportWidthRef.current = event.nativeEvent.layout.width;
  };

  const handleContentSizeChange = (width: number) => {
    contentWidthRef.current = width;
    scrollToPeriod(activeId, false);
  };

  const handleChipLayout = (periodId: string, event: LayoutChangeEvent) => {
    layoutsRef.current[periodId] = {
      x: event.nativeEvent.layout.x,
      width: event.nativeEvent.layout.width,
    };
    if (periodId === activeId) {
      scrollToPeriod(periodId, false);
    }
  };

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      className="flex-grow-0"
      contentContainerClassName="items-center gap-2 px-5"
      onLayout={handleViewportLayout}
      onContentSizeChange={handleContentSizeChange}
    >
      {periods.map((period) => {
        const isActive = period.id === activeId;
        return (
          <Pressable
            key={period.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(period.id)}
            onLayout={(event) => handleChipLayout(period.id, event)}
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
};
