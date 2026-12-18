import { AppConfig } from '@/lib/config';
import { ApiError, NETWORK_ERROR_MESSAGE, OFFLINE_MESSAGE, apiErrorFromPayload } from '@/lib/errors';
import { tokenStore } from '@/lib/token-store';
import type { ApiRequestOptions, ApiErrorPayload, HttpMethod, QueryParams } from '@/types';

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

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

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = await tokenStore.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(buildUrl('/api/v1/auth/refresh'), {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) {
      await tokenStore.clear();
      return null;
    }
    const data = (await response.json()) as TokenResponse;
    await tokenStore.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return data.accessToken;
  } catch {
    return null;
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
    const token = await tokenStore.getAccessToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  const send = (headersToSend: Record<string, string>) =>
    fetch(buildUrl(path, params), {
      method: method as HttpMethod,
      headers: headersToSend,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

  try {
    let response = await send(requestHeaders);

    if (response.status === 401 && withAuth) {
      const refreshedToken = await refreshAccessToken();
      if (refreshedToken) {
        requestHeaders.Authorization = `Bearer ${refreshedToken}`;
        response = await send(requestHeaders);
      }
    }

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
