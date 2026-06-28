import { useId } from 'react';

interface LogoProps {
  /**
   * Size in em units. Defaults to 0.85em which tracks with surrounding text.
   * Use absolute pixel sizes only if rendering this standalone (no parent
   * text node providing font-size).
   */
  size?: number;
  className?: string;
  /** Accessible label — when set, the logo becomes role=img and is announced. */
  title?: string;
}

/**
 * The Omni Converter logo — a "morph" mark representing transformation
 * between file formats.
 *
 * Left half: an organic semi-circle in our brand amber gradient, representing
 * the source file (input as-is, untouched).
 * Right half: a rounded-corner rectangle in the parent text color (stone-900
 * light / stone-50 dark), representing the structured output.
 * The 2-unit gap between the halves reads as the "transform" — the moment a
 * file becomes a different format. Reads top-to-bottom; no arrows, no
 * recycling iconography.
 *
 * Scales by `em`. Pass `title` only when used standalone (favicon cards,
 * share cards, error states), NOT when it's adjacent to the wordmark — screen
 * readers would announce the same label twice.
 */
export function Logo({ size = 0.85, className = '', title }: LogoProps) {
  // React 18's useId() returns strings like ":r0:" — colons aren't valid in
  // url(#...) fragments, so we sanitize the id before using it in SVG.
  const rawId = useId();
  const gradId = 'omni-amber-' + rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const href = '#' + gradId;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={'inline-block shrink-0 ' + className}
      style={{
        width: size + 'em',
        height: size + 'em',
      }}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Left: organic origin (amber) */}
      <path d="M10 2C4.477 2 0 6.477 0 12s4.477 10 10 10V2z" fill={'url(' + href + ')'} />
      {/* Right: structured target (text color) */}
      <path
        d="M12 2H21C22.657 2 24 3.343 24 5V19C24 20.657 22.657 22 21 22H12V2z"
        className="fill-stone-900 dark:fill-stone-50"
      />
    </svg>
  );
}

export default Logo;
