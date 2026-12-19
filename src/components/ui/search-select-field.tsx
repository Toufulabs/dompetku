import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';

export interface SearchSelectOption {
  value: string;
  label: string;
}

interface SearchSelectFieldProps {
  label: string;
  value: string | null;
  placeholder: string;
  options: SearchSelectOption[];
  onChange: (value: string) => void;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  searchPlaceholder?: string;
  emptyText?: string;
}

export const SearchSelectField = ({
  label,
  value,
  placeholder,
  options,
  onChange,
  icon,
  error,
  searchPlaceholder = 'Cari...',
  emptyText = 'Tidak ada pilihan yang cocok.',
}: SearchSelectFieldProps) => {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const filtered =
    normalized.length === 0
      ? options
      : options.filter((option) => option.label.toLowerCase().includes(normalized));

  const close = () => {
    setVisible(false);
    setQuery('');
  };

  const select = (nextValue: string) => {
    onChange(nextValue);
    close();
  };

  return (
    <>
      <SelectField
        label={label}
        value={value}
        placeholder={placeholder}
        icon={icon}
        error={error}
        onPress={() => setVisible(true)}
      />
      <BottomSheet visible={visible} title={label} onClose={close}>
        <View className="gap-3">
          <TextField
            value={query}
            onChangeText={setQuery}
            placeholder={searchPlaceholder}
            autoCorrect={false}
            autoCapitalize="none"
            leftAdornment={<Ionicons name="search-outline" size={16} color="#94A3B8" />}
          />
          <ScrollView
            className="max-h-80"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filtered.length === 0 ? (
              <Text className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {emptyText}
              </Text>
            ) : (
              filtered.map((option, index) => {
                const isSelected = option.value === value;
                const isLast = index === filtered.length - 1;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => select(option.value)}
                    className={`flex-row items-center justify-between py-3.5 ${
                      isLast ? '' : 'border-b border-slate-100 dark:border-slate-800'
                    }`}
                  >
                    <Text
                      className={`flex-1 pr-2 text-[15px] ${
                        isSelected
                          ? 'font-semibold text-brand-600 dark:text-brand-400'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {option.label}
                    </Text>
                    {isSelected ? (
                      <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                    ) : null}
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      </BottomSheet>
    </>
  );
};
