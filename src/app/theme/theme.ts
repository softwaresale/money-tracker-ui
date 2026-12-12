import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { PreferencesService, ThemePreference } from '../prefs/preferences';

export type ResolvedTheme = 'light' | 'dark';

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

/**
 * Applies the dark mode class to the root element and keeps it in sync with the
 * user's preference, falling back to the operating system setting.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly preferences = inject(PreferencesService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly preference = signal<ThemePreference>(
    this.preferences.getTheme() ?? 'system',
  );
  private readonly systemPrefersDark = signal(this.getSystemPreference());

  /** The preference the user selected: "system", "light" or "dark". */
  readonly themePreference = this.preference.asReadonly();

  /** The theme that is actually rendered, with "system" resolved. */
  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const preference = this.preference();
    if (preference === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return preference;
  });

  readonly isDark = computed(() => this.resolvedTheme() === 'dark');

  constructor() {
    this.watchSystemPreference();
    this.applyTheme();

    effect(() => {
      this.applyTheme();
    });
  }

  /** Persists a theme preference and applies it immediately. */
  setTheme(preference: ThemePreference) {
    this.preference.set(preference);
    this.preferences.setTheme(preference);
    this.applyTheme();
  }

  private watchSystemPreference() {
    const mediaQuery = this.getMediaQuery();
    if (!mediaQuery) {
      return;
    }

    const listener = (event: MediaQueryListEvent) => this.systemPrefersDark.set(event.matches);
    mediaQuery.addEventListener('change', listener);
    this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', listener));
  }

  private getSystemPreference(): boolean {
    return this.getMediaQuery()?.matches ?? false;
  }

  private applyTheme() {
    this.document.documentElement.classList.toggle('dark', this.isDark());
  }

  private getMediaQuery(): MediaQueryList | null {
    const view = this.document.defaultView;
    return typeof view?.matchMedia === 'function' ? view.matchMedia(DARK_MEDIA_QUERY) : null;
  }
}
