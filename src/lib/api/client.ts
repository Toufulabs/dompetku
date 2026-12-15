import { AppConfig } from '@/lib/config';
import { ApiError, NETWORK_ERROR_MESSAGE, OFFLINE_MESSAGE, apiErrorFromPayload } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { ApiRequestOptions, ApiErrorPayload, HttpMethod, QueryParams } from '@/types';

/**
 * Wrapper fetch kecil untuk REST API di luar Supabase
 * (mis. backend tambahan di EXPO_PUBLIC_API_BASE_URL).
 *
 * Semua pemanggilan ikut menyisipkan access token Supabase sebagai Bearer,
 * punya batas waktu, dan melempar `ApiError` dengan pesan bahasa Indonesia.
 * Data Supabase sendiri tetap lewat supabase-js di folder `services`.
 */
const buildUrl = (path: string, params?: QueryParams): string => {
  const base = AppConfig.apiBaseUrl.replace(/\/$/, '');
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`;
  if (!params) return url;

  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');

  return query.length > 0 ? `${url}?${query}` : url;
};

const getAccessToken = async (): Promise<string | null> => {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
};

const parseErrorPayload = async (response: Response): Promise<ApiErrorPayload> => {
  try {
    const text = await response.text();
    if (!text) return {};
    const parsed = JSON.parse(text) as ApiErrorPayload;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
};

const request = async <T>(path: string, options: ApiRequestOptions = {}): Promise<T> => {
  const {
    method = 'GET',
    body,
    params,
    headers,
    signal,
    timeoutMs = AppConfig.requestTimeoutMs,
    withAuth = true,
  } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener('abort', () => controller.abort());

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...headers,
  };

  if (withAuth) {
    const token = await getAccessToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(buildUrl(path, params), {
      method: method as HttpMethod,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const payload = await parseErrorPayload(response);
      throw apiErrorFromPayload(payload, response.status);
    }
    if (response.status === 204) return undefined as T;

    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(OFFLINE_MESSAGE, 408, 'timeout');
    }
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0, 'network');
  } finally {
    clearTimeout(timeout);
  }
};

export const apiClient = {
  request,
  get: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};
