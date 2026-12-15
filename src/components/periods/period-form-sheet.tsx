import { useState } from 'react';
import { View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import type { Period, PeriodInput } from '@/types';

interface PeriodFormSheetProps {
  visible: boolean;
  period: Period | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (input: PeriodInput) => void;
}

interface PeriodFormProps {
  period: Period | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  onSubmit: (input: PeriodInput) => void;
}

/** Isi form; dipasang ulang setiap sheet dibuka supaya nilainya segar. */
const PeriodForm = ({ period, defaultSortOrder, isSubmitting, onSubmit }: PeriodFormProps) => {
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
    <View className="gap-4">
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
      />
    </View>
  );
};

/** Form tambah/edit periode. */
export const PeriodFormSheet = ({
  visible,
  period,
  defaultSortOrder,
  isSubmitting,
  onClose,
  onSubmit,
}: PeriodFormSheetProps) => (
  <BottomSheet
    visible={visible}
    title={period ? 'Edit Periode' : 'Periode Baru'}
    subtitle="Periode dipakai untuk mengelompokkan transaksi."
    onClose={onClose}
  >
    {visible ? (
      <PeriodForm
        key={period?.id ?? 'new'}
        period={period}
        defaultSortOrder={defaultSortOrder}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
      />
    ) : null}
  </BottomSheet>
);
