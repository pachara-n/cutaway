export type SafeParseResult<T> =
  | { success: true; data: T }
  | { success: false };

export interface SafeParser<T> {
  safeParse(input: unknown): SafeParseResult<T>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createSafeStorage(backing?: StorageLike) {
  const memory = new Map<string, string>();
  let fallback = false;

  function resolveBacking(): StorageLike | null {
    if (backing) return backing;
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage;
    } catch {
      fallback = true;
      return null;
    }
  }

  return {
    isMemoryFallback: () => fallback,
    read<T>(key: string, schema: SafeParser<T>, defaultValue: T): T {
      let raw: string | null = null;
      const store = resolveBacking();
      if (store && !fallback) {
        try {
          raw = store.getItem(key);
        } catch {
          fallback = true;
          raw = memory.get(key) ?? null;
        }
      } else {
        raw = memory.get(key) ?? null;
      }
      if (!raw) return defaultValue;
      try {
        const parsed = schema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : defaultValue;
      } catch {
        return defaultValue;
      }
    },
    write<T>(key: string, value: T): void {
      const serialized = JSON.stringify(value);
      memory.set(key, serialized);
      const store = resolveBacking();
      if (store && !fallback) {
        try {
          store.setItem(key, serialized);
        } catch {
          fallback = true;
        }
      }
    },
    remove(key: string): void {
      memory.delete(key);
      const store = resolveBacking();
      if (store && !fallback) {
        try {
          store.removeItem(key);
        } catch {
          fallback = true;
        }
      }
    },
  };
}

export const defaultStorage = createSafeStorage();
