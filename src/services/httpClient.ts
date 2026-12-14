import axios, { isAxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import type { ApiErrorBody } from '../types/api';

// Same origin: CloudFront routes /api/* to the backend in production, the Vite proxy in development.
const API_URL = '/api/v1';

type QueryParams = Record<string, string | number>;

export class ApiError extends Error {
  readonly status: number | null;
  /** Backend error code (`{ detail, code }`), when the API sends one. */
  readonly code: string | null;

  constructor(message: string, status: number | null = null, code: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const isApiErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === 'object' && value !== null && 'detail' in value;

const readErrorBody = async (data: unknown): Promise<ApiErrorBody | null> => {
  if (data instanceof Blob) {
    try {
      const parsed: unknown = JSON.parse(await data.text());
      return isApiErrorBody(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return isApiErrorBody(data) ? data : null;
};

const describeDetail = (detail: ApiErrorBody['detail']): string =>
  typeof detail === 'string' ? detail : detail.map((issue) => issue.msg).join('; ');

const toApiError = async (error: unknown): Promise<ApiError> => {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    const body = await readErrorBody(error.response?.data);
    return new ApiError(
      body ? describeDetail(body.detail) : error.message,
      error.response?.status ?? null,
      body?.code ?? null,
    );
  }
  return new ApiError(error instanceof Error ? error.message : 'Unexpected error');
};

export const httpClient = axios.create({ baseURL: API_URL, withCredentials: true });

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const sessionExpiredListeners = new Set<() => void>();

/** Calls `listener` when the session is over (the refresh token was refused); returns the unsubscribe function. */
export const onSessionExpired = (listener: () => void): (() => void) => {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
};

const notifySessionExpired = () => sessionExpiredListeners.forEach((listener) => listener());

// One refresh at a time: requests refused while it runs wait for it (true: repeat them, false: the session is over).
let refreshing: Promise<boolean> | null = null;

const isAuthEndpoint = (url: string | undefined) =>
  !!url && ['/auth/login', '/auth/refresh', '/auth/logout'].some((path) => url.includes(path));

// A repeated request comes back through this interceptor, so its error is already an ApiError.
const isUnauthorized = (error: unknown) =>
  (isAxiosError(error) && error.response?.status === 401) || (error instanceof ApiError && error.status === 401);

/**
 * Rotates the session. A refused refresh does not always mean the session is over: another tab may have rotated the
 * same cookie a moment earlier, and then the shared cookies already hold a fresh session. So `request` is repeated once
 * before giving up; only a repeated 401 ends the session.
 */
const refreshSession = async (request: RetriableConfig): Promise<{ alive: boolean; response?: AxiosResponse }> => {
  try {
    await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
    return { alive: true };
  } catch (refreshError) {
    if (!isUnauthorized(refreshError)) throw refreshError;
    try {
      return { alive: true, response: await httpClient(request) };
    } catch (retryError) {
      if (isUnauthorized(retryError)) return { alive: false };
      throw retryError;
    }
  }
};

httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const request = isAxiosError(error) ? (error.config as RetriableConfig | undefined) : undefined;
    if (!isUnauthorized(error) || !request || request._retry || isAuthEndpoint(request.url)) {
      throw await toApiError(error);
    }
    request._retry = true;

    if (refreshing) {
      if (!(await refreshing)) throw await toApiError(error);
      return httpClient(request);
    }

    let outcome: { alive: boolean; response?: AxiosResponse };
    const done = refreshSession(request);
    // Never rejects: a refresh that failed for another reason (network) lets the waiting requests fail on their own.
    refreshing = done.then(
      (result) => result.alive,
      () => false,
    );
    try {
      outcome = await done;
    } catch (refreshError) {
      throw await toApiError(refreshError);
    } finally {
      refreshing = null;
    }
    if (!outcome.alive) {
      notifySessionExpired();
      throw await toApiError(error);
    }
    return outcome.response ?? httpClient(request);
  },
);

/** URL of an API resource that the browser loads directly (tiles, images). */
export const apiUrl = (path: string, params?: QueryParams): string => {
  const query = params
    ? `?${new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]))}`
    : '';
  return `${API_URL}${path}${query}`;
};

export const fetchBlob = async (path: string, params?: QueryParams): Promise<Blob> =>
  (await httpClient.get<Blob>(path, { params, responseType: 'blob' })).data;
