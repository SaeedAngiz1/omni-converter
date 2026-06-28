import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { SAMPLES, type SampleAsset } from '../utils/samples';
import { cn } from '../utils/cn';

interface SamplePickerProps {
  onSelect: (sample: SampleAsset) => void | Promise<void>;
  disabled?: boolean;
}

/**
 * Quiet, byline-style sample picker. Each tile is a label, not a button-with-
 * -disclaimer: tap it, the converter fills in the loaded sample + recommended
 * target. Visible only when there's no file loaded so it doesn't compete with
 * the active flow.
 */
export function SamplePicker({ onSelect, disabled }: SamplePickerProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handle = async (s: SampleAsset) => {
    if (disabled || loadingId !== null) return;
    setError(null);
    setLoadingId(s.label);
    try {
      await onSelect(s);
    } catch (e) {
      setError((e as Error).message || 'Could not load sample');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        Don't have a file? Try a sample
      </div>
      <div className="flex flex-wrap gap-1.5">
        {SAMPLES.map(s => {
          const isLoading = loadingId === s.label;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => handle(s)}
              disabled={disabled || loadingId !== null}
              className={cn(
                'group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition',
                'hairline bg-white dark:bg-neutral-950',
                'text-stone-700 dark:text-stone-200',
                'hover:bg-stone-50 dark:hover:bg-neutral-900 hover:border-stone-400 dark:hover:border-neutral-700',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/30 focus-visible:ring-offset-2 dark:focus-visible:ring-stone-100/30 dark:focus-visible:ring-offset-neutral-950',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              )}
              aria-label={'Try sample ' + s.label}
              title={s.description}
            >
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                <span aria-hidden="true" className="text-amber-500/80 dark:text-amber-300/70">·</span>
              )}
              {s.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p className="text-[11px] text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
