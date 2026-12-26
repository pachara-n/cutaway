import { atom } from 'nanostores';
import { z } from 'zod';
import { defaultStorage } from './storageAdapter';

const PREFS_KEY = 'cutaway:v1:prefs';

export const prefsSchema = z.object({
  theme: z.enum(['dark', 'light']),
  reducedMotion: z.boolean(),
  stickyCramMode: z.boolean(),
});

export type CutawayPrefs = z.infer<typeof prefsSchema>;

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
