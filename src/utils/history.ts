import type { ConversionHistoryEntry } from '../types';

const STORAGE_KEY = 'omni-converter.history';
export const MAX_ENTRIES = 8;

// Probe once and cache the result for the page lifetime.
let storageCache: Storage | null | undefined;
function probeStorage(): Storage | null {
  if (storageCache !== undefined) return storageCache;
  try {
    if (typeof window === 'undefined') {
      storageCache = null;
      return null;
    }
    const probe = '__oc_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    storageCache = window.localStorage;
  } catch {
    storageCache = null;
  }
  return storageCache;
}

export function readHistory(): ConversionHistoryEntry[] {
  const store = probeStorage();
  if (!store) return [];
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is ConversionHistoryEntry =>
        typeof e === 'object' &&
        e !== null &&
        typeof e.id === 'string' &&
        typeof e.sourceName === 'string',
    );
  } catch {
    return [];
  }
}

export function appendHistory(entry: ConversionHistoryEntry): ConversionHistoryEntry[] {
  const store = probeStorage();
  if (!store) return [];
  const existing = readHistory();
  const next = [entry, ...existing].slice(0, MAX_ENTRIES);
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Quota or serialization problem — skip silently; UI remains useful.
  }
  return next;
}

export function clearHistory(): void {
  const store = probeStorage();
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** Human-friendly "3 minutes ago" formatter. */
export function timeAgo(timestamp: number, now: number = Date.now()): string {
  const seconds = Math.floor((now - timestamp) / 1000);
  if (seconds < 5) return 'just now';
  if (seconds < 60) return seconds + 's ago';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + 'm ago';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + 'h ago';
  const days = Math.floor(hours / 24);
  if (days < 7) return days + 'd ago';
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}
