import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { homeFor } from '../navigation';
import type { UserRole } from '../types';
import { getSessionUser, type SessionUser } from './session';

const allRoles: readonly UserRole[] = ['Kitchen', 'Cashier', 'Manager'];

/** Call from a client-only load function: redirects guests to /login and other roles to their home page. */
export function requireRole(roles: readonly UserRole[] = allRoles): SessionUser {
  const user = getSessionUser();
  if (!user) redirect(307, resolve('/login'));
  if (!roles.includes(user.role)) redirect(307, resolve(homeFor(user.role)));
  return user;
}
