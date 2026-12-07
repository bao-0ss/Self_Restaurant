// Origin of the API, without /api. "/" (or "") means same origin as the page,
// used when a reverse proxy serves frontend and backend on one address.
const configuredOrigin = import.meta.env.PUBLIC_API_BASE_URL ?? 'http://localhost:5119';

if (configuredOrigin.includes('/api')) {
  throw new Error('PUBLIC_API_BASE_URL must contain only the API origin, without /api.');
}

export const apiBase = configuredOrigin.replace(/\/$/, '');
export const isDemoMode = false;
