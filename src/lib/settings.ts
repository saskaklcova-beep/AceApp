import type {LanguageCode} from '../i18n';

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  language: LanguageCode;
}

const SETTINGS_KEY = 'ace_apply_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      language:
        parsed.language && ['en', 'es', 'fr', 'de', 'sk', 'ja', 'sr'].includes(parsed.language)
          ? parsed.language
          : 'en',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}
