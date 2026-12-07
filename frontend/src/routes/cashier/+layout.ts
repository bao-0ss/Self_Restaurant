import { requireRole } from '#lib/auth/guard';

// Session lives in localStorage, so staff pages render on the client only.
export const ssr = false;

export function load() {
  return { user: requireRole(['Cashier', 'Manager']) };
}
