import { TestBed } from '@angular/core/testing';

import { THEME_PREFERENCE_KEY } from '../prefs/preferences';
import { ThemeService } from './theme';

describe('ThemeService', () => {
  let listeners: Set<(event: MediaQueryListEvent) => void>;
  let mediaQueryList: { matches: boolean };

  const emitSystemTheme = (matches: boolean) => {
    mediaQueryList.matches = matches;
    listeners.forEach((listener) => listener({ matches } as MediaQueryListEvent));
  };

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');

    listeners = new Set();
    mediaQueryList = { matches: false };

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        ...mediaQueryList,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
          listeners.add(listener),
        removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
          listeners.delete(listener),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('should follow the system theme by default', () => {
    mediaQueryList.matches = true;

    const service = TestBed.inject(ThemeService);
    TestBed.tick();

    expect(service.themePreference()).toBe('system');
    expect(service.resolvedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('should use a stored theme preference over the system theme', () => {
    mediaQueryList.matches = true;
    localStorage.setItem(THEME_PREFERENCE_KEY, 'light');

    const service = TestBed.inject(ThemeService);
    TestBed.tick();

    expect(service.themePreference()).toBe('light');
    expect(service.resolvedTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('should update when the system theme changes', () => {
    const service = TestBed.inject(ThemeService);

    emitSystemTheme(true);
    TestBed.tick();

    expect(service.resolvedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('should persist an explicit theme preference', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');
    TestBed.tick();

    expect(service.themePreference()).toBe('dark');
    expect(localStorage.getItem(THEME_PREFERENCE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('should switch back to following the system theme', () => {
    mediaQueryList.matches = true;
    localStorage.setItem(THEME_PREFERENCE_KEY, 'light');
    const service = TestBed.inject(ThemeService);

    service.setTheme('system');
    TestBed.tick();

    expect(service.themePreference()).toBe('system');
    expect(service.resolvedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
