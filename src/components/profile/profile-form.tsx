import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BirthDatePickerSheet } from '@/components/ui/birth-date-picker-sheet';
import { Button } from '@/components/ui/button';
import { SearchSelectField } from '@/components/ui/search-select-field';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { TIMEZONE_OPTIONS } from '@/lib/profile-options';
import type { ProfileOption } from '@/lib/profile-options';
import { formatDate } from '@/lib/utils/format';
import type { ProfileInput } from '@/types';

interface ProfileFormProps {
  initialDisplayName: string;
  initialPhoneNumber: string;
  initialBirthDate: string;
  initialTimezone: string;
  initialCurrency: string;
  currencyOptions: ProfileOption[];
  isSubmitting: boolean;
  onSubmit: (input: ProfileInput) => void;
}

const PHONE_PATTERN = /^\+?[0-9]{8,15}$/;

export const ProfileForm = ({
  initialDisplayName,
  initialPhoneNumber,
  initialBirthDate,
  initialTimezone,
  initialCurrency,
  currencyOptions,
  isSubmitting,
  onSubmit,
}: ProfileFormProps) => {
  const [name, setName] = useState(initialDisplayName);
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [currency, setCurrency] = useState(initialCurrency);
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [birthPickerVisible, setBirthPickerVisible] = useState(false);

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      setNameError('Nama wajib diisi.');
      return;
    }
    if (trimmedName.length > 80) {
      setNameError('Nama maksimal 80 karakter.');
      return;
    }

    const compactPhone = phoneNumber.trim().replace(/[\s-]/g, '');
    if (compactPhone.length > 0 && !PHONE_PATTERN.test(compactPhone)) {
      setPhoneError('Nomor HP tidak valid.');
      return;
    }

    onSubmit({
      displayName: trimmedName,
      phoneNumber: compactPhone,
      birthDate,
      timezone,
      currency,
    });
  };

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerClassName="gap-5 px-5 pb-12 pt-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextField
          label="Nama tampilan"
          value={name}
          onChangeText={(text) => {
            setName(text);
            setNameError(null);
          }}
          placeholder="Contoh: Wildan"
          maxLength={80}
          autoFocus
          helper="Nama ini tampil di beranda dan pengaturan."
          error={nameError}
        />

        <TextField
          label="Nomor HP"
          value={phoneNumber}
          onChangeText={(text) => {
            setPhoneNumber(text);
            setPhoneError(null);
          }}
          placeholder="08123456789"
          keyboardType="phone-pad"
          helper="Opsional. 8-15 digit, boleh diawali +."
          error={phoneError}
        />

        <View className="gap-1">
          <SelectField
            label="Tanggal lahir"
            value={birthDate ? formatDate(birthDate) : null}
            placeholder="Pilih tanggal lahir"
            icon="calendar-outline"
            onPress={() => setBirthPickerVisible(true)}
          />
          <Text className="text-[11px] text-slate-500 dark:text-slate-400">
            Opsional. Pilih lewat kalender.
          </Text>
        </View>

        <SearchSelectField
          label="Zona waktu"
          value={timezone}
          placeholder="Pilih zona waktu"
          icon="time-outline"
          options={TIMEZONE_OPTIONS}
          onChange={setTimezone}
          searchPlaceholder="Cari zona waktu..."
        />

        <SearchSelectField
          label="Mata uang"
          value={currency}
          placeholder="Pilih mata uang"
          icon="cash-outline"
          options={currencyOptions}
          onChange={setCurrency}
          searchPlaceholder="Cari mata uang..."
        />

        <Button
          label="Simpan Perubahan"
          onPress={handleSubmit}
          isLoading={isSubmitting}
          fullWidth
          size="lg"
          className="mt-2"
        />
      </ScrollView>

      <BirthDatePickerSheet
        visible={birthPickerVisible}
        value={birthDate || null}
        onSelect={setBirthDate}
        onClose={() => setBirthPickerVisible(false)}
      />
    </View>
  );
};
