import { Text } from 'react-native';
import { TextField } from '@/components/ui/text-field';
import { formatAmountInput, parseCurrencyInput } from '@/lib/utils/format';

interface AmountFieldProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  error?: string | null;
  helper?: string;
  autoFocus?: boolean;
}

/** Input nominal Rupiah: hanya digit, otomatis diberi pemisah ribuan. */
export const AmountField = ({
  value,
  onChange,
  label = 'Jumlah',
  error,
  helper,
  autoFocus = false,
}: AmountFieldProps) => (
  <TextField
    label={label}
    error={error}
    helper={helper}
    autoFocus={autoFocus}
    keyboardType="number-pad"
    value={value === 0 ? '' : formatAmountInput(String(value))}
    onChangeText={(text) => onChange(parseCurrencyInput(text))}
    placeholder="25.000"
    leftAdornment={<Text className="text-base font-semibold text-slate-500 dark:text-slate-400">Rp</Text>}
  />
);
