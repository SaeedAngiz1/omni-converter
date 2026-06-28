import { Braces, Scissors } from 'lucide-react';
import type { ConversionOptions } from '../types';

interface OptionsPanelProps {
  options: ConversionOptions;
  onChange: (options: ConversionOptions) => void;
  /** Which knob to render. Empty array = render nothing. */
  show: Array<'prettyJson' | 'trimCsv'>;
}

/**
 * Render only the toggles that are relevant to the current conversion path.
 * Keeping this in one place means the layout stays stable even on data →
 * data conversions.
 */
export function OptionsPanel({ options, onChange, show }: OptionsPanelProps) {
  if (show.length === 0) return null;

  return (
    <div className="rounded-xl bg-stone-50 dark:bg-neutral-900/60 hairline p-3 sm:p-4 space-y-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
        Options
      </p>
      {show.includes('prettyJson') && (
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={options.prettyJson}
            onChange={(e) => onChange({ ...options, prettyJson: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:focus:ring-stone-100"
          />
          <span className="flex-1 flex items-center gap-2 text-sm text-stone-700 dark:text-stone-200 group-hover:text-stone-900 dark:group-hover:text-white transition-colors">
            <Braces className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pretty-print JSON output</span>
          </span>
        </label>
      )}
      {show.includes('trimCsv') && (
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={options.trimCsv}
            onChange={(e) => onChange({ ...options, trimCsv: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:focus:ring-stone-100"
          />
          <span className="flex-1 flex items-center gap-2 text-sm text-stone-700 dark:text-stone-200 group-hover:text-stone-900 dark:group-hover:text-white transition-colors">
            <Scissors className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Trim whitespace from CSV cells</span>
          </span>
        </label>
      )}
    </div>
  );
}
