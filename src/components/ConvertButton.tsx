import { useEffect, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

interface ConvertButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isConverting: boolean;
  /** Live progress fraction (0..1) from the conversion engine, or null. */
  progress: number | null;
}

const MIN_INDETERMINATE_MS = 320;

export function ConvertButton({ onClick, disabled, isConverting, progress }: ConvertButtonProps) {
  // Force the spinner to render for at least MIN_INDETERMINATE_MS so the user
  // feels a brief confirmation that something happened — even when the
  // conversion is genuinely instant (which is the point).
  const [minElapsed, setMinElapsed] = useState(false);
  useEffect(() => {
    if (!isConverting) {
      setMinElapsed(false);
      return;
    }
    const t = window.setTimeout(() => setMinElapsed(true), MIN_INDETERMINATE_MS);
    return () => window.clearTimeout(t);
  }, [isConverting]);

  const showProgressBar =
    isConverting && minElapsed && progress != null && progress > 0 && progress < 1;
  const fraction = showProgressBar && progress != null ? Math.max(0.06, Math.min(1, progress)) : 0;
  const showTrackAlways = isConverting; // subtle track during the entire run

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-busy={isConverting}
        aria-label={isConverting ? 'Converting in progress' : 'Convert file now'}
        className={cn(
          'group relative w-full overflow-hidden rounded-xl px-5 py-3 font-semibold text-sm text-stone-50 transition-all duration-200',
          'bg-stone-900 hover:bg-stone-800 active:scale-[0.99] dark:bg-stone-50 dark:text-stone-900 dark:hover:bg-white',
          'disabled:bg-stone-200 disabled:text-stone-400 dark:disabled:bg-neutral-800 dark:disabled:text-neutral-500 disabled:cursor-not-allowed disabled:active:scale-100',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/40 focus-visible:ring-offset-2 dark:focus-visible:ring-stone-100/40 dark:focus-visible:ring-offset-neutral-950',
          'flex items-center justify-center gap-2 select-none',
          isConverting && 'cursor-wait',
        )}
      >
        {isConverting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        )}
        <span>{isConverting ? 'Converting…' : 'Convert'}</span>
      </button>

      {/* Indeterminate shimmer during the first ~320ms, then a real progress bar. */}
      {showTrackAlways && (
        <div
          aria-hidden="true"
          className="relative h-1 w-full overflow-hidden rounded-full bg-stone-200/70 dark:bg-neutral-800/70"
        >
          <div
            className={cn(
              'absolute inset-y-0 left-0 rounded-full bg-stone-900 dark:bg-stone-50 transition-[width] duration-150 ease-out',
              !showProgressBar && 'animate-progress-indeterminate w-1/3',
            )}
            style={showProgressBar ? { width: (fraction * 100).toFixed(1) + '%' } : undefined}
          />
        </div>
      )}
    </div>
  );
}
