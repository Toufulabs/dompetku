export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  params?: QueryParams;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Batas waktu request dalam milidetik (default dari AppConfig). */
  timeoutMs?: number;
  /** Sisipkan access token Supabase sebagai Bearer (default true). */
  withAuth?: boolean;
}

/** Bentuk error yang diharapkan dari server REST. */
export interface ApiErrorPayload {
  message?: string;
  code?: string;
  details?: unknown;
}
