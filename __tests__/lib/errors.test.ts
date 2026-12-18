import { describe, expect, it } from '@jest/globals';
import {
  ApiError,
  GENERIC_ERROR_MESSAGE,
  apiErrorFromPayload,
  errorMessage,
  toApiError,
} from '@/lib/errors';

describe('ApiError', () => {
  it('menyimpan status, code, dan details', () => {
    const error = new ApiError('Gagal', 500, 'E500', { field: 'x' });
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ApiError');
    expect(error.message).toBe('Gagal');
    expect(error.status).toBe(500);
    expect(error.code).toBe('E500');
    expect(error.details).toEqual({ field: 'x' });
  });

  it('memakai default status 0', () => {
    const error = new ApiError('Gagal');
    expect(error.status).toBe(0);
    expect(error.code).toBeUndefined();
  });
});

describe('toApiError', () => {
  it('mengembalikan ApiError yang sama', () => {
    const original = new ApiError('Asli', 400);
    expect(toApiError(original)).toBe(original);
  });

  it('memakai pesan override untuk kode tertentu', () => {
    const error = toApiError({ code: '23505', message: 'duplicate' }, { '23505': 'Sudah ada.' });
    expect(error.message).toBe('Sudah ada.');
    expect(error.status).toBe(400);
    expect(error.code).toBe('23505');
  });

  it('memakai pesan default postgres', () => {
    expect(toApiError({ code: '23503' }).message).toBe(
      'Data terkait masih dipakai dan tidak dapat dihapus.',
    );
    expect(toApiError({ code: '42501', status: 403 }).status).toBe(403);
    expect(toApiError({ code: '23514' }).message).toBe('Data tidak valid. Periksa kembali isian Anda.');
    expect(toApiError({ code: '22P02' }).message).toBe('Format data tidak dikenali server.');
  });

  it('memakai message dari error bila ada', () => {
    const error = toApiError({ message: '  Pesan server  ', status: 401, details: { a: 1 } });
    expect(error.message).toBe('Pesan server');
    expect(error.status).toBe(401);
    expect(error.details).toEqual({ a: 1 });
    expect(toApiError({ message: 'Tanpa status' }).status).toBe(400);
  });

  it('jatuh ke pesan generik untuk input kosong', () => {
    expect(toApiError(null).message).toBe(GENERIC_ERROR_MESSAGE);
    expect(toApiError({}).message).toBe(GENERIC_ERROR_MESSAGE);
    expect(toApiError({ message: '   ' }).message).toBe(GENERIC_ERROR_MESSAGE);
  });
});

describe('errorMessage', () => {
  it('mengambil pesan dari ApiError, Error, atau generik', () => {
    expect(errorMessage(new ApiError('Api', 400))).toBe('Api');
    expect(errorMessage(new Error('Biasa'))).toBe('Biasa');
    expect(errorMessage(new Error(''))).toBe(GENERIC_ERROR_MESSAGE);
    expect(errorMessage('string')).toBe(GENERIC_ERROR_MESSAGE);
    expect(errorMessage(null)).toBe(GENERIC_ERROR_MESSAGE);
  });
});

describe('apiErrorFromPayload', () => {
  it('membuat ApiError dari payload', () => {
    const error = apiErrorFromPayload({ message: 'Not found', code: 'E404', details: [1] }, 404);
    expect(error.message).toBe('Not found');
    expect(error.status).toBe(404);
    expect(error.code).toBe('E404');
    expect(error.details).toEqual([1]);
  });

  it('memakai pesan generik bila payload tanpa message', () => {
    expect(apiErrorFromPayload({}, 500).message).toBe(GENERIC_ERROR_MESSAGE);
  });
});
