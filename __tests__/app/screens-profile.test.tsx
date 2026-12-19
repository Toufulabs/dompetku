import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import ProfileScreen from '@/app/profile';
import { useCurrentUser, useUpdateProfile } from '@/hooks/use-auth';
import { useCurrencyOptions } from '@/hooks/use-currencies';
import { makeUser } from '../test-utils/fixtures';

const mockRouter = { back: jest.fn(), push: jest.fn(), replace: jest.fn() };

jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('@/hooks/use-auth', () => ({ useCurrentUser: jest.fn(), useUpdateProfile: jest.fn() }));
jest.mock('@/hooks/use-currencies', () => ({ useCurrencyOptions: jest.fn() }));

const currentUserMock = jest.mocked(useCurrentUser);
const updateProfileMock = jest.mocked(useUpdateProfile);
const currencyOptionsMock = jest.mocked(useCurrencyOptions);

describe('ProfileScreen', () => {
  const mutateAsync = jest.fn() as unknown as jest.Mock<(input: unknown) => Promise<unknown>>;

  beforeEach(() => {
    jest.clearAllMocks();
    currentUserMock.mockReturnValue(
      makeUser({
        displayName: 'Wildan Fathir',
        phoneNumber: '081234567890',
        birthDate: '1995-08-17',
        timezone: 'Asia/Jakarta',
        currency: 'IDR',
      }),
    );
    updateProfileMock.mockReturnValue({
      mutateAsync,
      isPending: false,
    } as unknown as ReturnType<typeof useUpdateProfile>);
    currencyOptionsMock.mockReturnValue([
      { value: 'IDR', label: 'IDR - Rupiah' },
      { value: 'USD', label: 'USD - US Dollar' },
    ]);
    mutateAsync.mockResolvedValue(makeUser({ displayName: 'Nama Baru' }));
  });

  it('memvalidasi dan menyimpan seluruh data profil', async () => {
    const { getByText, getByDisplayValue, queryByText, getByPlaceholderText, getByLabelText } =
      await render(<ProfileScreen />);
    expect(getByDisplayValue('Wildan Fathir')).toBeTruthy();
    expect(getByDisplayValue('081234567890')).toBeTruthy();
    expect(getByText('17 Agu 1995')).toBeTruthy();

    await fireEvent.changeText(getByDisplayValue('Wildan Fathir'), '   ');
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(getByText('Nama wajib diisi.')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('Contoh: Wildan'), 'A');
    expect(queryByText('Nama wajib diisi.')).toBeNull();
    await fireEvent.changeText(getByPlaceholderText('Contoh: Wildan'), 'a'.repeat(81));
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(getByText('Nama maksimal 80 karakter.')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('Contoh: Wildan'), '  Nama Baru  ');

    await fireEvent.changeText(getByDisplayValue('081234567890'), '123');
    await fireEvent.press(getByText('Simpan Perubahan'));
    expect(getByText('Nomor HP tidak valid.')).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText('08123456789'), '0812-3456-7890');
    expect(queryByText('Nomor HP tidak valid.')).toBeNull();

    await fireEvent.press(getByLabelText('Tanggal lahir'));
    expect(getByText('Pilih Tanggal Lahir')).toBeTruthy();
    await fireEvent.press(getByLabelText('16 Agu 1995'));
    await waitFor(() => expect(queryByText('Pilih Tanggal Lahir')).toBeNull());
    expect(getByText('16 Agu 1995')).toBeTruthy();

    await fireEvent.press(getByLabelText('Mata uang'));
    await fireEvent.press(getByText('USD - US Dollar'));
    await fireEvent.press(getByLabelText('Zona waktu'));
    await fireEvent.press(getByText('WITA - Asia/Makassar'));

    await fireEvent.press(getByText('Simpan Perubahan'));
    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith({
        displayName: 'Nama Baru',
        phoneNumber: '081234567890',
        birthDate: '1995-08-16',
        timezone: 'Asia/Makassar',
        currency: 'USD',
      }),
    );
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('menangani user null dan error submit', async () => {
    currentUserMock.mockReturnValue(null);
    mutateAsync.mockRejectedValue(new Error('gagal'));
    const { getByText, getByPlaceholderText } = await render(<ProfileScreen />);
    const nameInput = getByPlaceholderText('Contoh: Wildan');
    expect(nameInput.props.value).toBe('');
    expect(getByText('Asia/Jakarta')).toBeTruthy();
    expect(getByText('IDR')).toBeTruthy();
    expect(getByText('Pilih tanggal lahir')).toBeTruthy();

    await fireEvent.changeText(nameInput, 'Nama Baru');
    await fireEvent.press(getByText('Simpan Perubahan'));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalled());
    expect(mockRouter.back).not.toHaveBeenCalled();
  });

  it('menutup halaman lewat tombol kembali', async () => {
    const { getByLabelText } = await render(<ProfileScreen />);
    await fireEvent.press(getByLabelText('Kembali'));
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
