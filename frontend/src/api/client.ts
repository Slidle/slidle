/**
 * Cliente HTTP del backend (Hono). La URL base viene de `VITE_API_URL` (ver `.env.example`);
 * se fija al compilar, así que en Vercel debe definirse antes del build.
 */
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} respondió ${response.status}`);
  }
  return (await response.json()) as T;
}
