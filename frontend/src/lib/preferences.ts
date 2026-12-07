import type { StaffPreferences } from './types';

export const defaultPreferences: StaffPreferences = {
  refreshSeconds: 10,
  compact: false,
  startPage: ''
};

const key = (username: string) => `self_prefs_${username}`;

export function getPreferences(username = ''): StaffPreferences {
  if (typeof localStorage === 'undefined') return { ...defaultPreferences };
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key(username)) || '{}');
    return { ...defaultPreferences, ...(stored && typeof stored === 'object' ? stored : {}) };
  } catch {
    return { ...defaultPreferences };
  }
}

export function savePreferences(username: string, preferences: StaffPreferences): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(key(username), JSON.stringify(preferences));
}
