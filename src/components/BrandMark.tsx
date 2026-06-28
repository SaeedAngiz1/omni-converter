import { Logo } from './Logo';

interface BrandMarkProps {
  /** Visual size of the wordmark. */
  size?: 'sm' | 'md' | 'lg';
  /** Optional mark glyph (e.g. small dot before the wordmark). */
  withMark?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandMarkProps['size']>, string> = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-4xl sm:text-5xl',
};

const LOGO_SIZE: Record<NonNullable<BrandMarkProps['size']>, number> = {
  sm: 0.6,
  md: 0.65,
  lg: 0.7,
};

/**
 * The Omni Converter wordmark. "Omni" is set in our editorial serif so the
 * name has its own typographic character; "Converter" stays in the system
 * Inter stack so the UI feels coherent at every scale.
 *
 * Visual direction: quiet, editorial, not "loud." This is the brand element,
 * not a banner — it lives in the header, the meta tags, and the footer.
 *
 * The inline `<Logo />` here is intentionally decorative (no `title`) so a
 * screen reader announces the visible "Omni Converter" wordmark only once.
 */
export function BrandMark({ size = 'md', withMark = true, className = '' }: BrandMarkProps) {
  return (
    <span
      className={
        'inline-flex items-center gap-2 font-semibold tracking-tightest ' +
        SIZE_CLASSES[size] +
        ' ' +
        className
      }
    >
      {withMark && <Logo size={LOGO_SIZE[size]} />}
      <span>
        <span className="font-serif italic text-stone-900 dark:text-stone-50">Omni</span>
        <span className="font-sans text-stone-700 dark:text-stone-200"> Converter</span>
      </span>
    </span>
  );
}

interface CreatedByProps {
  className?: string;
}

/**
 * Tasteful creator by-line. Per the build spec this is a brand element —
 * not a banner, not a "click here" — so we deliberately keep it typographic
 * with no link affordances.
 */
export function CreatedBy({ className = '' }: CreatedByProps) {
  return (
    <p className={'text-xs text-stone-500 dark:text-neutral-400 ' + className}>
      <span>Omni Converter — created by </span>
      <span className="font-medium text-stone-700 dark:text-stone-200">Mohammad Saeed Angiz</span>
    </p>
  );
}

interface PrivacyPillProps {
  className?: string;
}

/**
 * Quiet inline indicator that the conversion runs locally. The dot is static
 * (no pulsing) to avoid reading as fake urgency, which the spec explicitly
 * forbids.
 */
export function PrivacyPill({ className = '' }: PrivacyPillProps) {
  return (
    <span className={'pill ' + className}>
      <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
      Running in your browser
    </span>
  );
}
