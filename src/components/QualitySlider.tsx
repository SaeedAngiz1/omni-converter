import { Sliders } from 'lucide-react';
import { cn } from '../utils/cn';

interface QualitySliderProps {
  value: number; // 0..1
  onChange: (value: number) => void;
  disabled?: boolean;
  /** When the target is lossless, hide the slider entirely. */
  hidden?: boolean;
}

/**
 * Quality slider for lossy image targets. The slider steps between "Smaller"
 * (lower quality, smaller file) and "Best" (higher quality). We render the
 * value as a percentage for clarity but persist as a 0..1 ratio internally.
 */
export function QualitySlider({ value, onChange, disabled, hidden }: QualitySliderProps) {
  if (hidden) return null;

  const percent = Math.round(value * 100);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="quality-slider"
          className="text-sm font-medium text-stone-700 dark:text-stone-200 inline-flex items-center gap-2"
        >
          <Sliders className="h-4 w-4" aria-hidden="true" />
          Quality
        </label>
        <span className="text-xs font-semibold text-stone-700 dark:text-stone-200 tabular-nums">
          {percent}%
        </span>
      </div>
      <input
        id="quality-slider"
        type="range"
        min={10}
        max={100}
        step={5}
        value={percent}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        disabled={disabled}
        aria-label="Image quality"
        aria-valuetext={percent + ' percent'}
        className={cn(
          'w-full h-1.5 appearance-none rounded-full bg-stone-200 dark:bg-neutral-800 cursor-pointer',
          'accent-stone-900 dark:accent-stone-100',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/30 focus-visible:ring-offset-2 dark:focus-visible:ring-stone-100/30 dark:focus-visible:ring-offset-neutral-950',
          disabled && 'opacity-50 cursor-not-allowed',
        )}
        style={{
          background: 'linear-gradient(to right, #1c1917 0%, #1c1917 ' + percent + '%, #e7e5e4 ' + percent + '%, #e7e5e4 100%)',
        }}
      />
      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
        <span>Smaller</span>
        <span>Best</span>
      </div>
    </div>
  );
}
