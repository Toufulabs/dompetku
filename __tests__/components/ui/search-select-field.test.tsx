import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { SearchSelectField } from '@/components/ui/search-select-field';

const options = [
  { value: 'IDR', label: 'IDR - Rupiah' },
  { value: 'USD', label: 'USD - US Dollar' },
];

describe('SearchSelectField', () => {
  it('mencari, memilih opsi, dan menutup sheet', async () => {
    const onChange = jest.fn();
    const { getByLabelText, getByPlaceholderText, getByText, getAllByLabelText, queryByText } =
      await render(
        <SearchSelectField
          label="Mata uang"
          value="IDR"
          placeholder="Pilih mata uang"
          options={options}
          onChange={onChange}
          searchPlaceholder="Cari mata uang..."
        />,
      );

    await fireEvent.press(getByLabelText('Mata uang'));
    expect(getByText('IDR - Rupiah')).toBeTruthy();
    expect(getByText('USD - US Dollar')).toBeTruthy();

    const search = getByPlaceholderText('Cari mata uang...');
    await fireEvent.changeText(search, '  usd  ');
    expect(queryByText('IDR - Rupiah')).toBeNull();
    expect(getByText('USD - US Dollar')).toBeTruthy();

    await fireEvent.changeText(search, 'zzz');
    expect(getByText('Tidak ada pilihan yang cocok.')).toBeTruthy();

    await fireEvent.changeText(search, 'idr');
    expect(getByText('IDR - Rupiah')).toBeTruthy();

    await fireEvent.changeText(search, 'usd');
    await fireEvent.press(getByText('USD - US Dollar'));
    expect(onChange).toHaveBeenCalledWith('USD');

    await fireEvent.press(getByLabelText('Mata uang'));
    const closeButtons = getAllByLabelText('Tutup');
    await fireEvent.press(closeButtons[0]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('memakai placeholder pencarian dan teks kosong bawaan', async () => {
    const { getByLabelText, getByPlaceholderText, getByText } = await render(
      <SearchSelectField
        label="Zona waktu"
        value={null}
        placeholder="Pilih zona waktu"
        options={options}
        onChange={jest.fn()}
      />,
    );
    await fireEvent.press(getByLabelText('Zona waktu'));
    expect(getByPlaceholderText('Cari...')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Cari...'), 'tidak-ada');
    expect(getByText('Tidak ada pilihan yang cocok.')).toBeTruthy();
  });
});
