import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AmountField } from '@/components/ui/amount-field';
import { AppHeader } from '@/components/ui/app-header';
import { Badge } from '@/components/ui/badge';
import { Button, IconButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterChip } from '@/components/ui/filter-chip';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen, ScreenScroll } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { SelectField } from '@/components/ui/select-field';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';

describe('Button & IconButton', () => {
  it('merender label, icon, dan memanggil onPress', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <Button label="Simpan" onPress={onPress} icon={<Text>IKON</Text>} fullWidth />,
    );
    expect(getByText('Simpan')).toBeTruthy();
    expect(getByText('IKON')).toBeTruthy();
    await fireEvent.press(getByText('Simpan'));
    expect(onPress).toHaveBeenCalled();
  });

  it('menonaktifkan tombol saat loading atau disabled', async () => {
    const onPress = jest.fn();
    const { getByText, rerender } = await render(
      <Button label="Simpan" onPress={onPress} isLoading />,
    );
    await fireEvent.press(getByText('Simpan'));
    expect(onPress).not.toHaveBeenCalled();

    await rerender(<Button label="Simpan" onPress={onPress} disabled />);
    await fireEvent.press(getByText('Simpan'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('mendukung semua varian, ukuran, dan loading danger', async () => {
    const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger', 'dangerOutline'] as const;
    for (const variant of variants) {
      const { unmount } = await render(
        <Button label={`v-${variant}`} onPress={jest.fn()} variant={variant} size="sm" />,
      );
      await unmount();
    }
    const { getByText } = await render(
      <Button label="Hapus" onPress={jest.fn()} variant="danger" size="lg" isLoading />,
    );
    expect(getByText('Hapus')).toBeTruthy();
  });

  it('IconButton memanggil onPress dan mendukung varian', async () => {
    const onPress = jest.fn();
    const { getByLabelText } = await render(
      <IconButton
        accessibilityLabel="Urutkan"
        icon={<Text>I</Text>}
        onPress={onPress}
        variant="danger"
      />,
    );
    await fireEvent.press(getByLabelText('Urutkan'));
    expect(onPress).toHaveBeenCalled();

    const plain = await render(
      <IconButton accessibilityLabel="Polos" icon={<Text>P</Text>} onPress={jest.fn()} variant="plain" />,
    );
    expect(plain.getByLabelText('Polos')).toBeTruthy();
  });
});

describe('Badge, Card, SectionHeader, Skeleton', () => {
  it('merender Badge semua tone', async () => {
    for (const tone of ['neutral', 'brand', 'income', 'expense'] as const) {
      const { getByText, unmount } = await render(<Badge label={`t-${tone}`} tone={tone} />);
      expect(getByText(`t-${tone}`)).toBeTruthy();
      await unmount();
    }
    const { getByText } = await render(<Badge label="Default" />);
    expect(getByText('Default')).toBeTruthy();
  });

  it('Card dan SectionHeader merender children/action', async () => {
    const { getByText } = await render(
      <Card className="p-4">
        <SectionHeader title="Judul" action={<Text>Aksi</Text>} />
        <Text>Isi</Text>
      </Card>,
    );
    expect(getByText('Judul')).toBeTruthy();
    expect(getByText('Aksi')).toBeTruthy();
    expect(getByText('Isi')).toBeTruthy();
  });

  it('Skeleton dan Card dirender dengan className default dan kustom', async () => {
    const custom = await render(<Skeleton className="h-4 w-10" />);
    expect(custom.toJSON()).toBeTruthy();
    const plain = await render(<Skeleton />);
    expect(plain.toJSON()).toBeTruthy();
    const card = await render(
      <Card>
        <Text>Tanpa kelas</Text>
      </Card>,
    );
    expect(card.getByText('Tanpa kelas')).toBeTruthy();
  });
});

describe('TextField & AmountField', () => {
  it('merender label, helper, error, dan menerima input', async () => {
    const onChangeText = jest.fn();
    const { getByText, getByPlaceholderText, rerender } = await render(
      <TextField
        label="Nama"
        helper="Bantuan"
        placeholder="Isi nama"
        leftAdornment={<Text>L</Text>}
        rightAdornment={<Text>R</Text>}
        onChangeText={onChangeText}
      />,
    );
    expect(getByText('Nama')).toBeTruthy();
    expect(getByText('Bantuan')).toBeTruthy();
    expect(getByText('L')).toBeTruthy();
    expect(getByText('R')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Isi nama'), 'Kopi');
    expect(onChangeText).toHaveBeenCalledWith('Kopi');

    await rerender(<TextField label="Nama" error="Wajib diisi" placeholder="Isi nama" />);
    expect(getByText('Wajib diisi')).toBeTruthy();
  });

  it('AmountField memformat nilai dan mem-parse input', async () => {
    const onChange = jest.fn();
    const { getByPlaceholderText, rerender } = await render(
      <AmountField value={0} onChange={onChange} />,
    );
    const input = getByPlaceholderText('25.000');
    expect(input.props.value).toBe('');
    await fireEvent.changeText(input, '12.345');
    expect(onChange).toHaveBeenCalledWith(12345);

    await rerender(<AmountField value={25000} onChange={onChange} />);
    expect(getByPlaceholderText('25.000').props.value).toBe('25.000');
  });
});

describe('SelectField, SegmentedControl, FilterChip, ProgressBar', () => {
  it('SelectField menampilkan placeholder/nilai dan error', async () => {
    const onPress = jest.fn();
    const { getByText, getByLabelText, rerender } = await render(
      <SelectField label="Kategori" value={null} placeholder="Pilih kategori" onPress={onPress} />,
    );
    expect(getByText('Pilih kategori')).toBeTruthy();
    await fireEvent.press(getByLabelText('Kategori'));
    expect(onPress).toHaveBeenCalled();

    await rerender(
      <SelectField
        label="Kategori"
        value="Makanan"
        placeholder="Pilih"
        icon="pricetag-outline"
        error="Wajib dipilih"
        onPress={onPress}
      />,
    );
    expect(getByText('Makanan')).toBeTruthy();
    expect(getByText('Wajib dipilih')).toBeTruthy();
  });

  it('SelectField tanpa label tetap berfungsi', async () => {
    const { getByText } = await render(
      <SelectField value="Rokok" placeholder="Pilih" onPress={jest.fn()} />,
    );
    expect(getByText('Rokok')).toBeTruthy();
  });

  it('SegmentedControl memilih opsi', async () => {
    const onChange = jest.fn();
    const { getByText } = await render(
      <SegmentedControl
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
        value="a"
        onChange={onChange}
      />,
    );
    await fireEvent.press(getByText('B'));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('FilterChip aktif/nonaktif dan tanpa ikon', async () => {
    const onPress = jest.fn();
    const first = await render(<FilterChip label="Periode" icon="calendar-outline" onPress={onPress} />);
    await fireEvent.press(first.getByText('Periode'));
    expect(onPress).toHaveBeenCalled();

    const second = await render(<FilterChip label="Tipe" isActive onPress={onPress} />);
    expect(second.getByText('Tipe')).toBeTruthy();
  });

  it('ProgressBar membatasi nilai', async () => {
    const { toJSON } = await render(<ProgressBar value={2} color="#FFF" />);
    expect(JSON.stringify(toJSON())).toContain('100%');
    const small = await render(<ProgressBar value={-1} color="#FFF" />);
    expect(JSON.stringify(small.toJSON())).toContain('2%');
  });
});

describe('Screen & states', () => {
  it('Screen dan ScreenScroll merender konten', async () => {
    const first = await render(
      <Screen>
        <Text>Konten</Text>
      </Screen>,
    );
    expect(first.getByText('Konten')).toBeTruthy();

    const onRefresh = jest.fn();
    const second = await render(
      <ScreenScroll hasTabBar={false} refreshing onRefresh={onRefresh}>
        <Text>Isi</Text>
      </ScreenScroll>,
    );
    expect(second.getByText('Isi')).toBeTruthy();
  });

  it('LoadingState, EmptyState, ErrorState', async () => {
    const loading = await render(<LoadingState />);
    expect(loading.getByText('Memuat data...')).toBeTruthy();
    const custom = await render(<LoadingState message="Memuat X" />);
    expect(custom.getByText('Memuat X')).toBeTruthy();

    const empty = await render(
      <EmptyState title="Kosong" description="Belum ada data" action={<Text>Tombol</Text>} />,
    );
    expect(empty.getByText('Kosong')).toBeTruthy();
    expect(empty.getByText('Belum ada data')).toBeTruthy();
    expect(empty.getByText('Tombol')).toBeTruthy();

    const emptyMinimal = await render(<EmptyState title="Minimal" />);
    expect(emptyMinimal.getByText('Minimal')).toBeTruthy();

    const onRetry = jest.fn();
    const error = await render(<ErrorState message="Gagal" onRetry={onRetry} />);
    await fireEvent.press(error.getByText('Coba Lagi'));
    expect(onRetry).toHaveBeenCalled();

    const errorNoRetry = await render(<ErrorState message="Gagal tanpa retry" />);
    expect(errorNoRetry.getByText('Gagal tanpa retry')).toBeTruthy();
  });

  it('AppHeader dengan tombol kembali', async () => {
    const onBack = jest.fn();
    const { getByText, getByLabelText } = await render(
      <AppHeader title="Judul" subtitle="Sub" right={<Text>Kanan</Text>} onBack={onBack} />,
    );
    expect(getByText('Judul')).toBeTruthy();
    expect(getByText('Sub')).toBeTruthy();
    expect(getByText('Kanan')).toBeTruthy();
    await fireEvent.press(getByLabelText('Kembali'));
    expect(onBack).toHaveBeenCalled();
  });
});
