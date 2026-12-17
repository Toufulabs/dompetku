import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import type { Period, PeriodInput } from '@/types';

interface PeriodFormProps {
  period: Period | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  onSubmit: (input: PeriodInput) => void;
}

export const PeriodForm = ({
  period,
  defaultSortOrder,
  isSubmitting,
  onSubmit,
}: PeriodFormProps) => {
  const [name, setName] = useState(period?.name ?? '');
  const [order, setOrder] = useState(String(period?.sortOrder ?? defaultSortOrder));
  const [errors, setErrors] = useState<{ name?: string; order?: string }>({});

  const handleSubmit = () => {
    const trimmed = name.trim();
    const parsedOrder = Number.parseInt(order.replace(/[^0-9]/g, ''), 10);
    const nextErrors: { name?: string; order?: string } = {};

    if (trimmed.length === 0) nextErrors.name = 'Nama periode wajib diisi.';
    if (Number.isNaN(parsedOrder)) nextErrors.order = 'Urutan harus berupa angka.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({ name: trimmed, sortOrder: parsedOrder });
  };

  return (
    <ScrollView
      contentContainerClassName="gap-5 px-5 pb-12 pt-4"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TextField
        label="Nama periode"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
        }}
        placeholder="Contoh: Gajian Januari"
        maxLength={32}
        autoFocus
        error={errors.name}
      />
      <TextField
        label="Urutan"
        value={order}
        onChangeText={(text) => {
          setOrder(text);
          if (errors.order) setErrors((prev) => ({ ...prev, order: undefined }));
        }}
        keyboardType="number-pad"
        placeholder="1"
        error={errors.order}
        helper="Urutan menentukan posisi periode pada pilihan transaksi."
      />
      <Button
        label={period ? 'Simpan Perubahan' : 'Tambah Periode'}
        onPress={handleSubmit}
        isLoading={isSubmitting}
        fullWidth
        size="lg"
        className="mt-2"
      />
    </ScrollView>
  );
};
