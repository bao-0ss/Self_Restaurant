import { clearSession, getToken } from '../auth/session';
import { apiBase as API_BASE } from '../config';

export class ApiError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export const apiBase = API_BASE;
export const isDemoMode = false;

async function readError(response: Response): Promise<{ message: string; details?: unknown }> {
  const text = await response.text();
  if (!text) return { message: `API ${response.status}` };

  try {
    const payload = JSON.parse(text) as { message?: string; title?: string; errors?: unknown };
    return {
      message: payload.message ?? payload.title ?? `API ${response.status}`,
      details: payload.errors
    };
  } catch {
    return { message: text };
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!response.ok) {
    const error = await readError(response);
    if (response.status === 401) clearSession();
    throw new ApiError(response.status, error.message, error.details);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
