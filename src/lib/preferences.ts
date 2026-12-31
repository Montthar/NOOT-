import type { FontScale, ThemeMode } from '../types';

export interface AppPreferences {
  themeMode: ThemeMode;
  fontScale: FontScale;
  speechRate: number;
  defaultSlowAudio: boolean;
}

export const PREFERENCES_STORAGE_KEY = 'nutq_preferences_v1';

export const DEFAULT_PREFERENCES: AppPreferences = {
  themeMode: 'system',
  fontScale: 'normal',
  speechRate: 0.9,
  defaultSlowAudio: false,
};

export function loadPreferences(): AppPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFERENCES };
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const themeMode: ThemeMode =
      parsed.themeMode === 'light' || parsed.themeMode === 'dark' || parsed.themeMode === 'system'
        ? parsed.themeMode
        : 'system';
    const fontScale: FontScale =
      parsed.fontScale === 'large' || parsed.fontScale === 'xlarge' || parsed.fontScale === 'normal'
        ? parsed.fontScale
        : 'normal';
    const speechRate =
      typeof parsed.speechRate === 'number' && parsed.speechRate >= 0.5 && parsed.speechRate <= 1.3
        ? parsed.speechRate
        : 0.9;
    return {
      themeMode,
      fontScale,
      speechRate,
      defaultSlowAudio: Boolean(parsed.defaultSlowAudio),
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: AppPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') return getSystemTheme();
  return mode;
}

export function applyPreferencesToDocument(prefs: AppPreferences): 'light' | 'dark' {
  const resolved = resolveTheme(prefs.themeMode);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    root.dataset.theme = resolved;
    root.dataset.fontScale = prefs.fontScale;
    root.style.colorScheme = resolved;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', resolved === 'dark' ? '#0B1214' : '#0F766E');
    }
    const appleStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleStatus) {
      appleStatus.setAttribute('content', resolved === 'dark' ? 'black-translucent' : 'default');
    }
  }
  return resolved;
}
