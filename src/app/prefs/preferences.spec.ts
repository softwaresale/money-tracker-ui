import { TestBed } from '@angular/core/testing';

import { PreferencesService, THEME_PREFERENCE_KEY } from './preferences';

describe('PreferencesService', () => {
  let service: PreferencesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PreferencesService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store and retrieve the theme preference', () => {
    service.setTheme('dark');

    expect(service.getTheme()).toBe('dark');
    expect(localStorage.getItem(THEME_PREFERENCE_KEY)).toBe('dark');
  });

  it('should ignore an invalid theme preference', () => {
    localStorage.setItem(THEME_PREFERENCE_KEY, 'sepia');

    expect(service.getTheme()).toBeNull();
  });
});
