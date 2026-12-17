import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { ApiError, NETWORK_ERROR_MESSAGE, OFFLINE_MESSAGE } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

jest.mock('@/lib/config', () => ({
  AppConfig: { apiBaseUrl: 'https://api.test/', requestTimeoutMs: 50 },
}));

jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: jest.fn() } },
}));

const getSession = jest.mocked(supabase.auth.getSession);
const fetchMock = jest.fn<(...args: any[]) => Promise<unknown>>();

const makeResponse = (options: { ok?: boolean; status?: number; text?: string }) => ({
  ok: options.ok ?? true,
  status: options.status ?? 200,
  text: jest.fn(async () => options.text ?? ''),
});

describe('apiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getSession.mockResolvedValue({ data: { session: { access_token: 'token-123' } } } as never);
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
  });

  it('tidak memakai auth bila withAuth false atau token kosong', async () => {
    await apiClient.get('/public', { withAuth: false });
    const headers1 = fetchMock.mock.calls[0][1]?.headers as Record<string, string>;
    expect(headers1.Authorization).toBeUndefined();
    expect(getSession).not.toHaveBeenCalled();

    getSession.mockResolvedValue({ data: { session: null } } as never);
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

  it('melempar ApiError dari payload error server', async () => {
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
  });

  it('melempar pesan jaringan saat fetch gagal', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Failed to fetch'));
    await expect(apiClient.get('/x')).rejects.toMatchObject({
      message: NETWORK_ERROR_MESSAGE,
      status: 0,
      code: 'network',
    });
  });

  it('melempar ApiError asli tanpa dibungkus ulang', async () => {
    const original = new ApiError('Asli', 418, 'TEAPOT');
    fetchMock.mockRejectedValueOnce(original);
    await expect(apiClient.get('/x')).rejects.toBe(original);
  });

  it('melempar OFFLINE_MESSAGE saat timeout', async () => {
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const error = new Error('Aborted');
            error.name = 'AbortError';
            reject(error);
          });
        }),
    );
    await expect(apiClient.get('/lambat', { timeoutMs: 5 })).rejects.toMatchObject({
      message: OFFLINE_MESSAGE,
      status: 408,
      code: 'timeout',
    });
  });

  it('meneruskan abort dari signal eksternal', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const error = new Error('Aborted');
            error.name = 'AbortError';
            reject(error);
          });
          controller.abort();
        }),
    );
    await expect(
      apiClient.get('/batal', { signal: controller.signal }),
    ).rejects.toMatchObject({ code: 'timeout' });
  });

  it('mengabaikan params yang semuanya kosong dan payload error non-objek', async () => {
    await apiClient.get('/items', { params: { a: undefined, b: null } });
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/items');

    fetchMock.mockResolvedValueOnce(makeResponse({ ok: false, status: 400, text: 'null' }) as never);
    await expect(apiClient.get('/a')).rejects.toMatchObject({ status: 400 });

    fetchMock.mockResolvedValueOnce(makeResponse({ ok: false, status: 400, text: '123' }) as never);
    await expect(apiClient.get('/b')).rejects.toMatchObject({ status: 400 });

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: jest.fn(async () => {
        throw new Error('stream rusak');
      }),
    } as never);
    await expect(apiClient.get('/c')).rejects.toMatchObject({ status: 400 });
  });

  it('request langsung tanpa options memakai GET default', async () => {
    await apiClient.request('/langsung');
    expect(fetchMock.mock.calls[0][1]?.method).toBe('GET');
  });

});
