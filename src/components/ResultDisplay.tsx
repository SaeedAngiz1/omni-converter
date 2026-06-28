import { useState } from 'react';
import { Check, Copy, Download, ArrowDownUp } from 'lucide-react';
import { cn } from '../utils/cn';
import { formatFileSize } from '../utils/format';

interface ResultDisplayProps {
  name: string;
  size: number;
  blob: Blob;
  sourceSize?: number;
  onReset: () => void;
  targetExtension?: string;
}

const TEXT_MIME_PREFIXES = ['text/', 'application/json', 'application/xml'];

function diffPct(source: number, target: number): { label: string; tone: 'positive' | 'negative' | 'neutral' } {
  if (source <= 0 || target <= 0) return { label: '—', tone: 'neutral' };
  if (source === target) return { label: '≈ same size', tone: 'neutral' };
  const ratio = (target - source) / source;
  if (Math.abs(ratio) < 0.02) return { label: '≈ same size', tone: 'neutral' };
  if (ratio < 0) {
    return { label: Math.round(-ratio * 100) + '% smaller', tone: 'positive' };
  }
  return { label: '+' + Math.round(ratio * 100) + '% larger', tone: 'negative' };
}

export function ResultDisplay({
  name,
  size,
  blob,
  sourceSize,
  onReset,
  targetExtension,
}: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);

  const isCopyable = TEXT_MIME_PREFIXES.some((p) => blob.type.startsWith(p));
  const diff = sourceSize ? diffPct(sourceSize, size) : null;
  const toneClasses: Record<NonNullable<typeof diff>['tone'], string> = {
    positive: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
    negative: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/60 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
    neutral: 'bg-stone-100 text-stone-600 ring-1 ring-stone-200/60 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700/60',
  };

  const download = () => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) return;
      const text = await blob.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="animate-fade-up rounded-2xl hairline bg-gradient-to-br from-emerald-50/60 via-white to-white dark:from-emerald-950/20 dark:via-neutral-950 dark:to-neutral-950 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="grid place-items-center h-9 w-9 shrink-0 rounded-full bg-emerald-600 text-white ring-1 ring-emerald-700/20" aria-hidden="true">
          <Check className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700/80 dark:text-emerald-300">
              Done — converted locally
            </p>
            {diff && (
              <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold inline-flex items-center gap-1', toneClasses[diff.tone])}>
                <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                {diff.label}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-base font-semibold text-stone-900 dark:text-stone-50" title={name}>
            {name}
          </p>
          <p className="text-xs text-stone-500 dark:text-stone-400">{formatFileSize(size)}
            {targetExtension && <span className="opacity-60">{' '}· .{targetExtension}</span>}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={download}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all',
            'bg-stone-900 text-stone-50 hover:bg-stone-800 active:scale-[0.98] dark:bg-stone-50 dark:text-stone-900 dark:hover:bg-white',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/40 focus-visible:ring-offset-2 dark:focus-visible:ring-stone-100/40 dark:focus-visible:ring-offset-neutral-950',
          )}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </button>
        {isCopyable && (
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? 'Copied to clipboard' : 'Copy result text to clipboard'}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all',
              'bg-white hairline text-stone-700 hover:bg-stone-50 active:scale-[0.98] dark:bg-neutral-900 dark:text-stone-200 dark:hover:bg-neutral-800',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/40 focus-visible:ring-offset-2 dark:focus-visible:ring-stone-100/40 dark:focus-visible:ring-offset-neutral-950',
              copied && 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-600',
            )}
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-stone-500 hover:text-stone-900 hover:bg-stone-100/80 dark:text-neutral-400 dark:hover:text-stone-50 dark:hover:bg-neutral-900 transition-colors"
        >
          Convert another
        </button>
      </div>
    </div>
  );
}
