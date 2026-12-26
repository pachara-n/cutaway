import { atom } from 'nanostores';
import { defaultStorage, type SafeParser } from './storageAdapter';

const PREFS_KEY = 'cutaway:v1:prefs';

export interface CutawayPrefs {
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  stickyCramMode: boolean;
}

export const prefsSchema: SafeParser<CutawayPrefs> = {
  safeParse(input: unknown) {
    if (!input || typeof input !== 'object') return { success: false };
    const obj = input as Record<string, unknown>;
    if (obj.theme !== 'dark' && obj.theme !== 'light') return { success: false };
    if (typeof obj.reducedMotion !== 'boolean') return { success: false };
    if (typeof obj.stickyCramMode !== 'boolean') return { success: false };
    return {
      success: true,
      data: {
        theme: obj.theme,
        reducedMotion: obj.reducedMotion,
        stickyCramMode: obj.stickyCramMode,
      },
    };
  },
};

const DEFAULT_PREFS: CutawayPrefs = {
  theme: 'dark',
  reducedMotion: false,
  stickyCramMode: false,
};

export const $prefs = atom<CutawayPrefs>(
  defaultStorage.read(PREFS_KEY, prefsSchema, DEFAULT_PREFS)
);
export const $cramMode = atom<boolean>($prefs.get().stickyCramMode);

export function setTheme(theme: 'dark' | 'light'): void {
  const next = { ...$prefs.get(), theme };
  $prefs.set(next);
  defaultStorage.write(PREFS_KEY, next);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

export function setCramMode(enabled: boolean, persistSticky?: boolean): void {
  $cramMode.set(enabled);
  if (typeof persistSticky === 'boolean') {
    const next = { ...$prefs.get(), stickyCramMode: persistSticky };
    $prefs.set(next);
    defaultStorage.write(PREFS_KEY, next);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-cram', enabled ? 'true' : 'false');
  }
}

export function setReducedMotion(enabled: boolean): void {
  const next = { ...$prefs.get(), reducedMotion: enabled };
  $prefs.set(next);
  defaultStorage.write(PREFS_KEY, next);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-reduced-motion', enabled ? 'true' : 'false');
  }
}
