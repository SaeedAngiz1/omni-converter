import { FileType2, Globe } from 'lucide-react';
import type { SupportedFormat } from '../types';
import { SUPPORTED_FORMATS, TARGETABLE_FORMATS, CATEGORY_LABEL, CATEGORY_DESCRIPTION } from '../utils/formats';
import { cn } from '../utils/cn';
import { getFileExtension } from '../utils/format';

interface FormatPickerProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  sourceFile?: File | null;
  /** When true, shows every supported format regardless of source type. */
  showAll?: boolean;
  onToggleShowAll?: () => void;
  /** Allow arbitrary category filter override (parent-controlled). */
  availableTypes?: SupportedFormat['type'][];
}

const TYPE_ORDER: SupportedFormat['type'][] = ['image', 'data', 'text', 'archive'];

const TYPE_COLOR: Record<SupportedFormat['type'], string> = {
  image: 'bg-amber-50/80 text-amber-700 ring-1 ring-amber-200/60 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  data: 'bg-sky-50/80 text-sky-700 ring-1 ring-sky-200/60 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
  text: 'bg-emerald-50/80 text-emerald-700 ring-1 ring-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  archive: 'bg-violet-50/80 text-violet-700 ring-1 ring-violet-200/60 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
};

export function FormatPicker({
  value,
  onChange,
  disabled = false,
  availableTypes,
  sourceFile,
  showAll = false,
  onToggleShowAll,
}: FormatPickerProps) {
  const sourceExt = sourceFile ? getFileExtension(sourceFile.name) : '';
  const sourceFormat = sourceExt ? SUPPORTED_FORMATS.find(f => f.extension === sourceExt) : null;

  // Selection pool: input-only formats (HEIC/HEIF) are decodable but never
  // offered as targets, no matter the toggle state.
  const usableFormats = TARGETABLE_FORMATS;

  const grouped = (() => {
    if (showAll) {
      return TYPE_ORDER.map(type => ({
        type,
        formats: usableFormats.filter(f => f.type === type),
      })).filter(g => g.formats.length > 0);
    }
    if (availableTypes) {
      return TYPE_ORDER
        .filter(t => availableTypes.includes(t))
        .map(type => ({
          type,
          formats: usableFormats.filter(f => f.type === type),
        }))
        .filter(g => g.formats.length > 0);
    }
    if (sourceFormat) {
      return [{
        type: sourceFormat.type,
        formats: usableFormats.filter(f => f.type === sourceFormat.type),
      }];
    }
    // No file loaded: show everything as a discovery surface.
    return TYPE_ORDER.map(type => ({
      type,
      formats: usableFormats.filter(f => f.type === type),
    })).filter(g => g.formats.length > 0);
  })();

  const showToggle = !!sourceFormat && !!onToggleShowAll;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label
          htmlFor="format-picker-grid"
          className="text-sm font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-2"
        >
          <FileType2 className="h-4 w-4" aria-hidden="true" />
          Convert to
        </label>
        <div className="flex items-center gap-3">
          {!value && sourceFormat && (
            <span className="text-[11px] text-stone-500 dark:text-stone-400">
              A sensible default will be suggested.
            </span>
          )}
          {showToggle && (
            <button
              type="button"
              onClick={onToggleShowAll}
              className={cn(
                'inline-flex items-center gap-1 text-[11px] font-medium rounded-md px-2 py-1 transition',
                'hairline bg-stone-50 dark:bg-neutral-900/60 text-stone-600 dark:text-stone-300',
                'hover:text-stone-900 hover:bg-white dark:hover:text-stone-50 dark:hover:bg-neutral-900',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/30 focus-visible:ring-offset-1 dark:focus-visible:ring-stone-100/30 dark:focus-visible:ring-offset-neutral-950',
              )}
              aria-pressed={showAll}
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              {showAll ? 'Show matching formats only' : 'Show all formats'}
            </button>
          )}
        </div>
      </div>

      <div
        id="format-picker-grid"
        className="space-y-4"
        role="radiogroup"
        aria-label="Output format"
      >
        {grouped.map(group => (
          <div key={group.type} className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', TYPE_COLOR[group.type])}>
                {CATEGORY_LABEL[group.type]}
              </span>
              <span className="text-[11px] text-stone-400 dark:text-stone-500">
                {CATEGORY_DESCRIPTION[group.type]}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {group.formats.map(format => {
                const isSameAsSource = sourceFormat && sourceFormat.id === format.id;
                const isActive = value === format.id;
                return (
                  <button
                    key={format.id}
                    role="radio"
                    aria-checked={isActive}
                    disabled={disabled}
                    type="button"
                    onClick={() => onChange(format.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 select-none',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-stone-100/40 dark:focus-visible:ring-offset-neutral-950',
                      !isActive && !disabled && 'bg-stone-100 text-stone-700 ring-1 ring-stone-200/60 hover:bg-stone-200/70 dark:bg-neutral-900 dark:text-stone-300 dark:ring-neutral-800/80 dark:hover:bg-neutral-800',
                      isActive && !isSameAsSource && 'bg-stone-900 text-stone-50 ring-1 ring-stone-900 dark:bg-stone-50 dark:text-stone-900 dark:ring-stone-50',
                      isSameAsSource && 'ring-1 ring-amber-200/70 dark:ring-amber-500/30',
                      disabled && 'opacity-50 cursor-not-allowed',
                    )}
                    title={'Convert to ' + format.label + (isSameAsSource ? ' (re-encode)' : '')}
                  >
                    {format.short}
                    {isSameAsSource && (
                      <span aria-hidden="true" className="text-[10px] uppercase tracking-wider text-amber-600/80 dark:text-amber-300/70 font-semibold">
                        re-encode
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {showAll && sourceFormat && (
          <p className="text-[11px] text-stone-500 dark:text-stone-400 italic pt-1">
            Note: cross-category conversions are best-effort. Some conversions may not match what you expect — e.g. PNG → JSON will not produce meaningful data.
          </p>
        )}
      </div>
    </div>
  );
}

export default FormatPicker;
