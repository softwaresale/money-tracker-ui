import { Injectable } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';

export type PreferenceKey =
  | 'moneytracker:preferences:defaultHousehold'
  | 'moneytracker:preferences:theme';

export const THEME_PREFERENCE_KEY = 'moneytracker:preferences:theme' satisfies PreferenceKey;

@Injectable({
  providedIn: 'root',
})
export class PreferencesService {

  storeItem(key: PreferenceKey, value: any) {
    const storageValue = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, storageValue);
  }

  getItem<T>(key: PreferenceKey): T | null {
    const data = localStorage.getItem(key);
    if (!data) {
      return null;
    }

    try {
      return JSON.parse(data) as T;
    } catch {
      return data as unknown as T;
    }
  }

  removeItem(key: PreferenceKey) {
    localStorage.removeItem(key);
  }

  getTheme(): ThemePreference | null {
    const theme = this.getItem<ThemePreference>(THEME_PREFERENCE_KEY);
    return theme === 'system' || theme === 'light' || theme === 'dark' ? theme : null;
  }

  setTheme(theme: ThemePreference) {
    this.storeItem(THEME_PREFERENCE_KEY, theme);
  }

  clear() {
    localStorage.clear();
  }
}
