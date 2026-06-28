// Loaded before every test. Adds:
//   1. @testing-library/jest-dom matchers (toBeInTheDocument, etc.)
//   2. A Storage-method polyfill for Node 22's experimental localStorage,
//      which the platform promotes over jsdom's own. Node 22's stub exposes
//      the global as a Storage-shaped object but `clear()`, `setItem()`,
//      `getItem()`, etc. may be missing — jsdom tests then crash on the
//      first beforeEach. We restore the full W3C Storage interface if any
//      method is missing.
import '@testing-library/jest-dom/vitest';

if (typeof globalThis.localStorage !== 'undefined') {
  const proto = Object.getPrototypeOf(globalThis.localStorage) as Record<string, unknown>;
  const missing = (['clear', 'setItem', 'getItem', 'removeItem', 'key'] as const).filter(
    (m) => typeof (globalThis.localStorage as unknown as Record<string, unknown>)[m] !== 'function',
  );
  if (missing.length > 0 || (proto && typeof proto.clear !== 'function')) {
    const store = new Map<string, string>();
    const polyfill: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (k) => (store.has(k) ? store.get(k)! : null),
      key: (i) => Array.from(store.keys())[i] ?? null,
      removeItem: (k) => {
        store.delete(k);
      },
      setItem: (k, v) => {
        store.set(k, String(v));
      },
    };
    try {
      Object.defineProperty(globalThis, 'localStorage', {
        value: polyfill,
        writable: true,
        configurable: true,
      });
    } catch {
      // If defineProperty fails (read-only host), fall back to per-method patching.
      for (const m of missing) {
        (globalThis.localStorage as unknown as Record<string, unknown>)[m] =
          polyfill[m as keyof Storage] as unknown;
      }
    }
  }
}
