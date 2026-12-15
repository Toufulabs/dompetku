import { Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import type { TextInputProps } from 'react-native';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string | null;
  helper?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  containerClassName?: string;
}

/** Input teks dengan label, ikon, dan pesan error bawaan. */
export const TextField = ({
  label,
  error,
  helper,
  leftAdornment,
  rightAdornment,
  containerClassName = '',
  className = '',
  ...inputProps
}: TextFieldProps) => (
  <View className={containerClassName}>
    {label ? (
      <Text className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </Text>
    ) : null}
    <View
      className={`flex-row items-center gap-2 rounded-xl border bg-white px-3.5 py-2.5 dark:bg-slate-900 ${
        error
          ? 'border-red-400 dark:border-red-500'
          : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      {leftAdornment}
      <TextInput
        className={`flex-1 py-0 text-[15px] text-slate-900 dark:text-slate-100 ${className}`}
        placeholderTextColor="#94A3B8"
        {...inputProps}
      />
      {rightAdornment}
    </View>
    {error ? (
      <Text className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">{error}</Text>
    ) : helper ? (
      <Text className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{helper}</Text>
    ) : null}
  </View>
);
