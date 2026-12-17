import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { autoColorFor } from '@/lib/utils/color';
import type { Category, CategoryInput, TransactionType } from '@/types';

interface CategoryFormProps {
  category: Category | null;
  isSubmitting: boolean;
  onSubmit: (input: CategoryInput) => void;
}

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

export const CategoryForm = ({ category, isSubmitting, onSubmit }: CategoryFormProps) => {
  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<TransactionType>(category?.type ?? 'expense');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    if (trimmed.length > 32) {
      setError('Nama kategori maksimal 32 karakter.');
      return;
    }
    onSubmit({
      name: trimmed,
      type,
      icon: category?.icon ?? 'label',
      color: category?.color ?? autoColorFor(trimmed),
    });
  };

  return (
    <ScrollView
      contentContainerClassName="gap-5 px-5 pb-12 pt-4"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TextField
        label="Nama kategori"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error) setError(null);
        }}
        placeholder="Contoh: Kopi"
        maxLength={32}
        autoFocus
        error={error}
      />

      {category ? null : (
        <View>
          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tipe
          </Text>
          <SegmentedControl options={TYPE_OPTIONS} value={type} onChange={setType} />
        </View>
      )}

      <Button
        label={category ? 'Simpan Perubahan' : 'Tambah Kategori'}
        onPress={handleSubmit}
        isLoading={isSubmitting}
        fullWidth
        size="lg"
        className="mt-2"
      />
    </ScrollView>
  );
};
