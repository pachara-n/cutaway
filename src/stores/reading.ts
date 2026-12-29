import { atom } from 'nanostores';

/** Last step opened in each lesson, and finished practice sets. Stays in this browser. */
function store<T extends object>(key: string, valid: (v: unknown) => boolean) {
  let init = {} as Record<string, T[keyof T]>;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
      if (raw && typeof raw === 'object') {
        init = Object.fromEntries(Object.entries(raw).filter(([, v]) => valid(v))) as typeof init;
      }
    } catch { /* unreadable data: start empty */ }
  }
  const $s = atom(init);
  const set = (id: string, v: T[keyof T]) => {
    if ($s.get()[id] === v) return;
    $s.set({ ...$s.get(), [id]: v });
    try { localStorage.setItem(key, JSON.stringify($s.get())); } catch { /* storage full or blocked */ }
  };
  return [$s, set] as const;
}

export const [$steps, setLastStep] = store<Record<string, number>>('cutaway:v1:steps', (v) => Number.isInteger(v));
export const [$practiceDone, setPracticeDone] = store<Record<string, string>>('cutaway:v1:practice', (v) => typeof v === 'string');
