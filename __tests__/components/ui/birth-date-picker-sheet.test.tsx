import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { BirthDatePickerSheet } from '@/components/ui/birth-date-picker-sheet';

describe('BirthDatePickerSheet', () => {
  it('memilih tanggal, navigasi bulan, memilih tahun, dan mengosongkan', async () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    const { getByText, getByLabelText } = await render(
      <BirthDatePickerSheet visible value="1995-08-17" onSelect={onSelect} onClose={onClose} />,
    );
    expect(getByText('Pilih Tanggal Lahir')).toBeTruthy();
    expect(getByText('17 Agu 1995')).toBeTruthy();
    expect(getByText('Agustus 1995')).toBeTruthy();

    await fireEvent.press(getByLabelText('Bulan sebelumnya'));
    expect(getByText('Juli 1995')).toBeTruthy();
    await fireEvent.press(getByLabelText('Bulan berikutnya'));
    expect(getByText('Agustus 1995')).toBeTruthy();

    await fireEvent.press(getByLabelText('16 Agu 1995'));
    expect(onSelect).toHaveBeenCalledWith('1995-08-16');
    expect(onClose).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText('Kosongkan'));
    expect(onSelect).toHaveBeenCalledWith('');
    expect(onClose).toHaveBeenCalledTimes(2);

    await fireEvent.press(getByLabelText('Pilih tahun'));
    expect(getByText('1990 - 1999')).toBeTruthy();
    await fireEvent.press(getByLabelText('Dekade sebelumnya'));
    expect(getByText('1980 - 1989')).toBeTruthy();
    await fireEvent.press(getByLabelText('Dekade berikutnya'));
    expect(getByText('1990 - 1999')).toBeTruthy();
    await fireEvent.press(getByText('Kosongkan'));
    expect(onClose).toHaveBeenCalledTimes(3);
    await fireEvent.press(getByLabelText('Tahun 1995'));
    expect(getByText('Agustus 1995')).toBeTruthy();

    await fireEvent.press(getByLabelText('Pilih tahun'));
    await fireEvent.press(getByText('Kembali ke kalender'));
    expect(getByText('Agustus 1995')).toBeTruthy();
  });

  it('memulai dari tahun default saat belum ada nilai', async () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    const { getByText, queryByText, getByLabelText } = await render(
      <BirthDatePickerSheet visible value={null} onSelect={onSelect} onClose={onClose} />,
    );
    expect(getByText('Belum dipilih')).toBeTruthy();
    expect(getByText('Januari 2000')).toBeTruthy();
    expect(queryByText('Kosongkan')).toBeNull();

    await fireEvent.press(getByLabelText('Pilih tahun'));
    expect(getByText('2000 - 2009')).toBeTruthy();
    await fireEvent.press(getByLabelText('Dekade sebelumnya'));
    expect(getByText('1990 - 1999')).toBeTruthy();
    await fireEvent.press(getByLabelText('Tahun 1995'));
    expect(getByText('Januari 1995')).toBeTruthy();
    await fireEvent.press(getByLabelText('15 Jan 1995'));
    expect(onSelect).toHaveBeenCalledWith('1995-01-15');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('membatasi dekade dan menonaktifkan tanggal masa depan', async () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    const first = await render(
      <BirthDatePickerSheet visible value="1900-01-15" onSelect={onSelect} onClose={onClose} />,
    );
    await fireEvent.press(first.getByLabelText('Pilih tahun'));
    expect(first.getByText('1900 - 1909')).toBeTruthy();
    await fireEvent.press(first.getByLabelText('Dekade sebelumnya'));
    expect(first.getByText('1900 - 1909')).toBeTruthy();
    await fireEvent.press(first.getByText('Kembali ke kalender'));
    await first.unmount();

    const future = await render(
      <BirthDatePickerSheet visible value="2999-12-01" onSelect={onSelect} onClose={onClose} />,
    );
    expect(future.getByText('Desember 2999')).toBeTruthy();
    await fireEvent.press(future.getByLabelText('31 Des 2999'));
    expect(onSelect).not.toHaveBeenCalled();
    await fireEvent.press(future.getByLabelText('Pilih tahun'));
    expect(future.getByLabelText('Tahun 2999')).toBeTruthy();
    await fireEvent.press(future.getByLabelText('Dekade berikutnya'));
    expect(future.getByLabelText('Tahun 2999')).toBeTruthy();
  });
});
