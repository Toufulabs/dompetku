import type { ApiErrorPayload } from '@/types';

/** Error tunggal untuk semua kegagalan data (HTTP maupun Supabase). */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, status = 0, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const GENERIC_ERROR_MESSAGE = 'Terjadi kesalahan. Silakan coba lagi.';
export const NETWORK_ERROR_MESSAGE =
  'Gagal terhubung ke server. Periksa koneksi internet Anda.';
export const OFFLINE_MESSAGE = 'Permintaan dibatalkan karena waktu habis.';

/** Kode error Postgres yang sering muncul -> pesan bahasa Indonesia. */
const DEFAULT_PG_MESSAGES: Record<string, string> = {
  '23505': 'Data sudah ada. Periksa kembali.',
  '23503': 'Data terkait masih dipakai dan tidak dapat dihapus.',
  '42501': 'Anda tidak memiliki izin untuk aksi ini.',
  '23514': 'Data tidak valid. Periksa kembali isian Anda.',
  '22P02': 'Format data tidak dikenali server.',
};

interface ErrorLike {
  message?: string;
  code?: string;
  details?: unknown;
  status?: number;
}

/**
 * Mengubah error apa pun (Postgrest, Auth, fetch, ApiError) menjadi ApiError
 * dengan pesan yang layak ditampilkan ke pengguna.
 * `overrideMessages` dipakai bila satu layar butuh pesan khusus per kode.
 */
export const toApiError = (
  error: unknown,
  overrideMessages: Record<string, string> = {},
): ApiError => {
  if (error instanceof ApiError) return error;

  const candidate = (error ?? {}) as ErrorLike;
  const code = candidate.code;

  if (code && overrideMessages[code]) {
    return new ApiError(overrideMessages[code], candidate.status ?? 400, code, candidate.details);
  }
  if (code && DEFAULT_PG_MESSAGES[code]) {
    return new ApiError(DEFAULT_PG_MESSAGES[code], candidate.status ?? 400, code, candidate.details);
  }

  const message = candidate.message?.trim();
  if (message) return new ApiError(message, candidate.status ?? 400, code, candidate.details);

  return new ApiError(GENERIC_ERROR_MESSAGE, candidate.status ?? 0, code, candidate.details);
};

/** Pesan siap tampil dari nilai error yang belum tentu ApiError. */
export const errorMessage = (error: unknown): string => {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return GENERIC_ERROR_MESSAGE;
};

/** Payload error dari REST API lain (dipakai apiClient). */
export const apiErrorFromPayload = (
  payload: ApiErrorPayload,
  status: number,
): ApiError => new ApiError(payload.message ?? GENERIC_ERROR_MESSAGE, status, payload.code, payload.details);
