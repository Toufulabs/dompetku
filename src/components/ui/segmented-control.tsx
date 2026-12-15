import { Pressable, Text, View } from 'react-native';

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Pengganti SegmentedButton Material: dua/tiga pilihan dalam satu pill. */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  className = '',
}: SegmentedControlProps<T>) => (
  <View
    className={`flex-row rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800 ${className}`}
  >
    {options.map((option) => {
      const isActive = option.value === value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          onPress={() => onChange(option.value)}
          className={`flex-1 items-center rounded-lg py-1.5 ${
            isActive ? 'bg-white dark:bg-slate-900' : 'bg-transparent'
          }`}
        >
          <Text
            className={`text-[13px] font-semibold ${
              isActive
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
