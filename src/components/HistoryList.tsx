import { useEffect, useState } from 'react';
import { History as HistoryIcon, Trash2 } from 'lucide-react';
import type { ConversionHistoryEntry } from '../types';
import { clearHistory, timeAgo } from '../utils/history';
import { findFormat } from '../utils/formats';
import { formatFileSize } from '../utils/format';

interface HistoryListProps {
  entries: ConversionHistoryEntry[];
  onChange: (next: ConversionHistoryEntry[]) => void;
}

/**
 * Local-only conversion history. Source/target format pairs with timestamps —
 * no blobs are stored (would blow past localStorage quota).
 */
export function HistoryList({ entries, onChange }: HistoryListProps) {
  // Force a re-render every 30 seconds so relative timestamps ("3m ago")
  // stay fresh. The state value itself is unused; this is intentional.
  const [, setNow] = useState<number>(Date.now());
  useEffect(() => {
    if (entries.length === 0) return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [entries.length]);

  const [confirming, setConfirming] = useState(false);

  // Auto-cancel the confirmation state after 4s if the user doesn't confirm.
  useEffect(() => {
    if (!confirming) return;
    const id = window.setTimeout(() => setConfirming(false), 4000);
    return () => window.clearTimeout(id);
  }, [confirming]);

  const handleClear = () => {
    if (entries.length === 0) return;
    if (confirming) {
      clearHistory();
      onChange([]);
      setConfirming(false);
    } else {
      setConfirming(true);
    }
  };

  if (entries.length === 0) {
    return (
      <section
        aria-label="Recent conversions"
        className="rounded-2xl hairline bg-white/60 dark:bg-neutral-950/60 p-4 sm:p-5"
      >
        <div className="flex items-center gap-2">
          <HistoryIcon className="h-4 w-4 text-stone-400" aria-hidden="true" />
          <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
            Recent conversions
          </h3>
        </div>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          Your recent conversions will appear here, only on this device. Nothing is uploaded or synced.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Recent conversions"
      className="rounded-2xl hairline bg-white/60 dark:bg-neutral-950/60 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HistoryIcon className="h-4 w-4 text-stone-400" aria-hidden="true" />
          <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
            Recent conversions
          </h3>
          <span className="text-[11px] text-stone-400 dark:text-stone-500">
            {' · local to this device'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleClear}
          aria-label={confirming ? 'Confirm clear' : 'Clear recent conversions history'}
          className={
            'inline-flex items-center gap-1 text-xs font-medium transition ' +
            (confirming
              ? 'text-red-600 dark:text-red-400 underline underline-offset-2'
              : 'text-stone-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400')
          }
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {confirming ? 'Click again to confirm' : 'Clear'}
        </button>
      </div>

      <ul className="mt-3 divide-y divide-stone-200/70 dark:divide-neutral-800/70">
        {entries.map(entry => {
          const target = findFormat(entry.targetFormat);
          const source = findFormat(entry.sourceFormat);
          return (
            <li key={entry.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate text-stone-800 dark:text-stone-200">
                  <span className="font-medium">{source?.short ?? entry.sourceFormat.toUpperCase()}</span>
                  <span className="mx-1.5 text-stone-400 dark:text-stone-500">→</span>
                  <span className="font-medium">{target?.short ?? entry.targetFormat.toUpperCase()}</span>
                  <span className="text-stone-400 dark:text-stone-500"> · {entry.sourceName}</span>
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {formatFileSize(entry.sourceSize)} → {formatFileSize(entry.targetSize)}
                  {' · '}
                  {timeAgo(entry.timestamp)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
