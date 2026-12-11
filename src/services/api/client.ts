import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ENV } from '@/constants/config';

type TokenGetter = () => string | null;
type UnauthorizedHandler = () => void;

let getToken: TokenGetter = () => null;
let onUnauthorized: UnauthorizedHandler = () => undefined;

export function configureApiClient(options: {
  getToken: TokenGetter;
  onUnauthorized?: UnauthorizedHandler;
}) {
  getToken = options.getToken;
  if (options.onUnauthorized) {
    onUnauthorized = options.onUnauthorized;
  }
}

export const apiClient = axios.create({
  baseURL: ENV.apiBaseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: { message?: string; code?: string } }>) => {
    if (error.response?.status === 401) {
      onUnauthorized();
    }

    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject({
      message,
      code: error.response?.data?.error?.code || error.code || 'UNKNOWN',
      status: error.response?.status,
      original: error,
    });
  }
);

export type ApiClientError = {
  message: string;
  code: string;
  status?: number;
  original?: unknown;
};
