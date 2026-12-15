import { View } from 'react-native';

interface ProgressBarProps {
  /** Rasio 0..1. */
  value: number;
  color: string;
  className?: string;
}

export const ProgressBar = ({ value, color, className = '' }: ProgressBarProps) => {
  const clamped = Math.max(0, Math.min(1, value));

  return (
    <View
      className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${className}`}
    >
      <View
        className="h-full rounded-full"
        style={{ width: `${Math.max(clamped * 100, 2)}%`, backgroundColor: color }}
      />
    </View>
  );
};
