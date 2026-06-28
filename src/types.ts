export type ConversionType = 'image' | 'data' | 'text' | 'archive';

export interface SupportedFormat {
  id: string;
  label: string;
  extension: string;
  type: ConversionType;
  /** Short label used in chips/pills */
  short: string;
  mimeType: string;
  /**
   * When true, the format is recognized as a valid input but never offered as
   * an output target. Used for container formats we can decode (HEIC, HEIF)
   * but don't write.
   */
  inputOnly?: boolean;
}

export interface ConversionResult {
  blob: Blob;
  name: string;
  size: number;
}

export interface ConversionOptions {
  /** 0..1 — only applied when the target is a lossy image (JPEG/WebP). */
  quality: number;
  /** Pretty-print JSON output (CSV is always interpreted as plain rows). */
  prettyJson: boolean;
  /** Trim whitespace around CSV cells. Pretty JSON already trims quotes/keys. */
  trimCsv: boolean;
}

export const DEFAULT_OPTIONS: ConversionOptions = {
  quality: 0.92,
  prettyJson: true,
  trimCsv: true,
};

/**
 * Bookkeeping entry shown in the local "Recent conversions" strip.
 * Note: we never persist Blobs (would blow past the localStorage budget),
 * only the metadata a returning user might want to glance at.
 */
export interface ConversionHistoryEntry {
  id: string;
  sourceName: string;
  sourceSize: number;
  sourceFormat: string;
  targetFormat: string;
  targetSize: number;
  timestamp: number;
}
