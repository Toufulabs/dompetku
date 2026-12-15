import { useState } from 'react';
import { Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { autoColorFor } from '@/lib/utils/color';
import type { Category, CategoryInput, TransactionType } from '@/types';

interface CategoryFormSheetProps {
  visible: boolean;
  category: Category | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (input: CategoryInput) => void;
}

interface CategoryFormProps {
  category: Category | null;
  isSubmitting: boolean;
  onSubmit: (input: CategoryInput) => void;
}

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

/** Isi form; dipasang ulang (remount) setiap sheet dibuka agar state bersih. */
const CategoryForm = ({ category, isSubmitting, onSubmit }: CategoryFormProps) => {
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
    <View className="gap-4">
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
      />
    </View>
  );
};

/** Form tambah/edit kategori. */
export const CategoryFormSheet = ({
  visible,
  category,
  isSubmitting,
  onClose,
  onSubmit,
}: CategoryFormSheetProps) => (
  <BottomSheet
    visible={visible}
    title={category ? 'Edit Kategori' : 'Kategori Baru'}
    subtitle={
      category?.isSystem
        ? 'Kategori bawaan: hanya nama yang bisa diubah.'
        : 'Warna kategori dipilih otomatis.'
    }
    onClose={onClose}
  >
    {visible ? (
      <CategoryForm
        key={category?.id ?? 'new'}
        category={category}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
      />
    ) : null}
  </BottomSheet>
);
