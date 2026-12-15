import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import type { ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'dangerOutline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const CONTAINER_BY_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-brand-500 active:bg-brand-600 border border-brand-500',
  secondary:
    'bg-slate-100 active:bg-slate-200 border border-slate-200 dark:bg-slate-800 dark:active:bg-slate-700 dark:border-slate-700',
  outline:
    'bg-transparent border border-slate-300 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-800',
  ghost: 'bg-transparent border border-transparent active:bg-slate-100 dark:active:bg-slate-800',
  danger: 'bg-red-600 active:bg-red-700 border border-red-600',
  dangerOutline:
    'bg-red-50 active:bg-red-100 border border-red-200 dark:bg-red-950/40 dark:border-red-900',
};

const LABEL_BY_VARIANT: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-slate-900 dark:text-slate-100',
  outline: 'text-slate-900 dark:text-slate-100',
  ghost: 'text-brand-600 dark:text-brand-400',
  danger: 'text-white',
  dangerOutline: 'text-red-600 dark:text-red-400',
};

const PADDING_BY_SIZE: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 rounded-lg',
  md: 'px-3.5 py-2.5 rounded-xl',
  lg: 'px-4 py-3 rounded-xl',
};

const TEXT_SIZE_BY_SIZE: Record<ButtonSize, string> = {
  sm: 'text-[13px]',
  md: 'text-[13px]',
  lg: 'text-[15px]',
};

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
}: ButtonProps) => {
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      disabled={isDisabled}
      onPress={onPress}
      className={`flex-row items-center justify-center gap-1.5 ${PADDING_BY_SIZE[size]} ${CONTAINER_BY_VARIANT[variant]} ${fullWidth ? 'w-full' : ''} ${isDisabled ? 'opacity-60' : ''} ${className}`}
    >
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : '#10B981'}
        />
      ) : (
        icon
      )}
      <Text className={`font-semibold ${TEXT_SIZE_BY_SIZE[size]} ${LABEL_BY_VARIANT[variant]}`}>
        {label}
      </Text>
    </Pressable>
  );
};

interface IconButtonProps {
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  className?: string;
  variant?: 'plain' | 'surface' | 'danger';
}

/** Tombol ikon kecil untuk header / aksi baris. */
export const IconButton = ({
  icon,
  onPress,
  accessibilityLabel,
  className = '',
  variant = 'surface',
}: IconButtonProps) => {
  const surface =
    variant === 'surface'
      ? 'bg-slate-100 dark:bg-slate-800'
      : variant === 'danger'
        ? 'bg-red-50 dark:bg-red-950/40'
        : 'bg-transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      className={`h-9 w-9 items-center justify-center rounded-full ${surface} ${className}`}
    >
      <View>{icon}</View>
    </Pressable>
  );
};
