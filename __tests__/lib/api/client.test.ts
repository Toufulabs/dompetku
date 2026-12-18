import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { ApiError, NETWORK_ERROR_MESSAGE, OFFLINE_MESSAGE } from '@/lib/errors';
import { tokenStore } from '@/lib/token-store';

jest.mock('@/lib/config', () => ({
  AppConfig: { apiBaseUrl: 'https://api.test/', requestTimeoutMs: 50 },
}));

jest.mock('@/lib/token-store', () => ({
  tokenStore: {
    getAccessToken: jest.fn(),
    getRefreshToken: jest.fn(),
    setTokens: jest.fn(),
    clear: jest.fn(),
  },
}));

const getAccessToken = jest.mocked(tokenStore.getAccessToken);
const getRefreshToken = jest.mocked(tokenStore.getRefreshToken);
const setTokens = jest.mocked(tokenStore.setTokens);
const clearTokens = jest.mocked(tokenStore.clear);
const fetchMock = jest.fn<(...args: any[]) => Promise<unknown>>();

const makeResponse = (options: { ok?: boolean; status?: number; text?: string; json?: unknown }) => ({
  ok: options.ok ?? true,
  status: options.status ?? 200,
  text: jest.fn(async () => options.text ?? ''),
  json: jest.fn(async () => options.json ?? {}),
});

describe('apiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getAccessToken.mockResolvedValue('token-123');
    getRefreshToken.mockResolvedValue(null);
    fetchMock.mockResolvedValue(makeResponse({ text: '{"ok":true}' }) as never);
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('GET dengan query params & header auth', async () => {
    const result = await apiClient.get<{ ok: boolean }>('/items', {
      params: { q: 'a b', n: 2, kosong: undefined, nol: null },
    });

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/items?q=a%20b&n=2',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Accept: 'application/json',
          Authorization: 'Bearer token-123',
        }),
      }),
    );
  });

  it('menambahkan slash bila path tanpa slash dan tanpa params', async () => {
    await apiClient.get('items');
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/items');
    await apiClient.get('/items', { params: { kosong: undefined, nol: null } });
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.test/items');
  });

  it('request default method GET tanpa options', async () => {
    const result = await apiClient.request<{ ok: boolean }>('/raw');
    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/raw',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('tidak memakai auth bila withAuth false atau token kosong', async () => {
    await apiClient.get('/public', { withAuth: false });
    const headers1 = fetchMock.mock.calls[0][1]?.headers as Record<string, string>;
    expect(headers1.Authorization).toBeUndefined();
    expect(getAccessToken).not.toHaveBeenCalled();

    getAccessToken.mockResolvedValue(null);
    await apiClient.get('/again');
    const headers2 = fetchMock.mock.calls[1][1]?.headers as Record<string, string>;
    expect(headers2.Authorization).toBeUndefined();
  });

  it('POST mengirim body JSON dan Content-Type', async () => {
    await apiClient.post('/items', { name: 'Kopi' }, { headers: { 'X-Test': '1' } });
    const init = fetchMock.mock.calls[0][1];
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe(JSON.stringify({ name: 'Kopi' }));
    expect(init?.headers).toEqual(
      expect.objectContaining({ 'Content-Type': 'application/json', 'X-Test': '1' }),
    );
  });

  it('mendukung put, patch, dan delete', async () => {
    await apiClient.put('/items/1', { a: 1 });
    await apiClient.patch('/items/1', { a: 2 });
    fetchMock.mockResolvedValueOnce(makeResponse({ status: 204 }) as never);
    const del = await apiClient.delete('/items/1');
    expect(del).toBeUndefined();
    expect(fetchMock.mock.calls[0][1]?.method).toBe('PUT');
    expect(fetchMock.mock.calls[1][1]?.method).toBe('PATCH');
    expect(fetchMock.mock.calls[2][1]?.method).toBe('DELETE');
  });

  it('mengembalikan undefined untuk body kosong', async () => {
    fetchMock.mockResolvedValueOnce(makeResponse({ text: '' }) as never);
    await expect(apiClient.get('/kosong')).resolves.toBeUndefined();
  });

  it('melempar ApiError dari envelope backend', async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse({
        ok: false,
        status: 422,
        text: '{"error":{"code":"validation_error","message":"Nama wajib diisi","details":{"field":"name"}}}',
      }) as never,
    );
    await expect(apiClient.get('/rusak')).rejects.toMatchObject({
      message: 'Nama wajib diisi',
      status: 422,
      code: 'validation_error',
      details: { field: 'name' },
    });
  });

  it('melempar ApiError dari payload lama', async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse({ ok: false, status: 400, text: '{"message":"Rusak","code":"E400"}' }) as never,
    );
    await expect(apiClient.get('/rusak')).rejects.toMatchObject({
      message: 'Rusak',
      status: 400,
      code: 'E400',
    });
  });

  it('melempar ApiError generik bila body error kosong atau bukan JSON', async () => {
    fetchMock.mockResolvedValueOnce(makeResponse({ ok: false, status: 500, text: '' }) as never);
    await expect(apiClient.get('/a')).rejects.toMatchObject({
      message: 'Terjadi kesalahan. Silakan coba lagi.',
      status: 500,
    });
    fetchMock.mockResolvedValueOnce(
      makeResponse({ ok: false, status: 502, text: 'bukan json' }) as never,
    );
    await expect(apiClient.get('/b')).rejects.toMatchObject({
      message: 'Terjadi kesalahan. Silakan coba lagi.',
      status: 502,
    });
    fetchMock.mockResolvedValueOnce(
      makeResponse({ ok: false, status: 500, text: 'null' }) as never,
    );
    await expect(apiClient.get('/c')).rejects.toMatchObject({
      message: 'Terjadi kesalahan. Silakan coba lagi.',
      status: 500,
    });
  });

  it('membatalkan request saat timeout', async () => {
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal as AbortSignal;
          signal.addEventListener('abort', () => {
            const error = new Error('aborted');
            error.name = 'AbortError';
            reject(error);
          });
        }),
    );
    await expect(apiClient.get('/slow', { timeoutMs: 5 })).rejects.toMatchObject({
      code: 'timeout',
      status: 408,
    });
  });

  it('menerjemahkan AbortError dan error jaringan', async () => {
    const abortError = new Error('aborted');
    abortError.name = 'AbortError';
    fetchMock.mockRejectedValueOnce(abortError);
    await expect(apiClient.get('/timeout')).rejects.toMatchObject({
      message: OFFLINE_MESSAGE,
      status: 408,
      code: 'timeout',
    });

    fetchMock.mockRejectedValueOnce(new Error('offline'));
    await expect(apiClient.get('/offline')).rejects.toMatchObject({
      message: NETWORK_ERROR_MESSAGE,
      status: 0,
      code: 'network',
    });
  });

  it('melempar ApiError bila request dibatalkan lewat signal', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementationOnce(async (_url, init) => {
      controller.abort();
      const signal = init?.signal as AbortSignal;
      const error = new Error('aborted');
      error.name = signal.aborted ? 'AbortError' : 'Other';
      throw error;
    });
    await expect(apiClient.get('/signal', { signal: controller.signal })).rejects.toBeInstanceOf(
      ApiError,
    );
  });

  it('refresh token lalu mengulang request saat 401', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse({ ok: false, status: 401, text: '{"error":{"message":"expired"}}' }) as never)
      .mockResolvedValueOnce(
        makeResponse({
          ok: true,
          status: 200,
          json: { accessToken: 'token-baru', refreshToken: 'refresh-baru' },
        }) as never,
      )
      .mockResolvedValueOnce(makeResponse({ text: '{"ok":true}' }) as never);
    getRefreshToken.mockResolvedValue('refresh-lama');

    const result = await apiClient.get<{ ok: boolean }>('/protected');

    expect(result).toEqual({ ok: true });
    expect(setTokens).toHaveBeenCalledWith({
      accessToken: 'token-baru',
      refreshToken: 'refresh-baru',
    });
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.test/api/v1/auth/refresh');
    const retryHeaders = fetchMock.mock.calls[2][1]?.headers as Record<string, string>;
    expect(retryHeaders.Authorization).toBe('Bearer token-baru');
  });

  it('melempar error 401 bila tidak ada refresh token', async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse({ ok: false, status: 401, text: '{"error":{"message":"tidak login"}}' }) as never,
    );
    await expect(apiClient.get('/protected')).rejects.toMatchObject({
      status: 401,
      message: 'tidak login',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('membersihkan token bila refresh ditolak server', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse({ ok: false, status: 401, text: '{"error":{"message":"expired"}}' }) as never)
      .mockResolvedValueOnce(makeResponse({ ok: false, status: 401, text: '{}' }) as never);
    getRefreshToken.mockResolvedValue('refresh-lama');

    await expect(apiClient.get('/protected')).rejects.toMatchObject({ status: 401 });
    expect(clearTokens).toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('tidak membersihkan token bila refresh gagal karena jaringan', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse({ ok: false, status: 401, text: '{"error":{"message":"expired"}}' }) as never)
      .mockRejectedValueOnce(new Error('offline'));
    getRefreshToken.mockResolvedValue('refresh-lama');

    await expect(apiClient.get('/protected')).rejects.toMatchObject({ status: 401 });
    expect(clearTokens).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('melempar error 401 kedua kalau token baru tetap ditolak', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse({ ok: false, status: 401, text: '{"error":{"message":"expired"}}' }) as never)
      .mockResolvedValueOnce(
        makeResponse({
          ok: true,
          status: 200,
          json: { accessToken: 'token-baru', refreshToken: 'refresh-baru' },
        }) as never,
      )
      .mockResolvedValueOnce(makeResponse({ ok: false, status: 401, text: '{"error":{"message":"masih ditolak"}}' }) as never);
    getRefreshToken.mockResolvedValue('refresh-lama');

    await expect(apiClient.get('/protected')).rejects.toMatchObject({
      status: 401,
      message: 'masih ditolak',
    });
  });
});
