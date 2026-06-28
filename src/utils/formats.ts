import type { SupportedFormat } from '../types';

/**
 * Master list of supported formats. The order matters — `suggestTargetFormat`
 * picks the first alternative of the same type, so the desired auto-default
 * should appear earlier in each type group.
 *
 * HEIC and HEIF are listed under images as input-only — we decode them via a
 * lazy-loaded WASM helper so users don't need a separate tool just to read
 * Apple photos. They never show up as conversion targets.
 */
export const SUPPORTED_FORMATS: SupportedFormat[] = [
  // Images — higher-fidelity targets come first so the default stays lossless.
  { id: 'png', label: 'PNG Image', short: 'PNG', extension: 'png', type: 'image', mimeType: 'image/png' },
  { id: 'webp', label: 'WebP Image', short: 'WebP', extension: 'webp', type: 'image', mimeType: 'image/webp' },
  { id: 'jpeg', label: 'JPEG Image', short: 'JPEG', extension: 'jpg', type: 'image', mimeType: 'image/jpeg' },
  { id: 'svg', label: 'SVG Vector', short: 'SVG', extension: 'svg', type: 'image', mimeType: 'image/svg+xml' },
  { id: 'heic', label: 'HEIC (Apple)', short: 'HEIC', extension: 'heic', type: 'image', mimeType: 'image/heic', inputOnly: true },
  { id: 'heif', label: 'HEIF Image', short: 'HEIF', extension: 'heif', type: 'image', mimeType: 'image/heif', inputOnly: true },

  // Data
  { id: 'json', label: 'JSON Data', short: 'JSON', extension: 'json', type: 'data', mimeType: 'application/json' },
  { id: 'csv', label: 'CSV Spreadsheet', short: 'CSV', extension: 'csv', type: 'data', mimeType: 'text/csv' },

  // Text
  { id: 'txt', label: 'Plain Text', short: 'TXT', extension: 'txt', type: 'text', mimeType: 'text/plain' },
  { id: 'md', label: 'Markdown', short: 'Markdown', extension: 'md', type: 'text', mimeType: 'text/markdown' },

  // Archives
  { id: 'zip', label: 'ZIP Archive', short: 'ZIP', extension: 'zip', type: 'archive', mimeType: 'application/zip' },
];

/** Formats that can be picked as conversion targets. Excludes input-only entries. */
export const TARGETABLE_FORMATS: SupportedFormat[] = SUPPORTED_FORMATS.filter((f) => !f.inputOnly);

export const CATEGORY_LABEL: Record<string, string> = {
  image: 'image',
  data: 'data',
  text: 'text',
  archive: 'archive',
};

export const CATEGORY_DESCRIPTION: Record<string, string> = {
  image: 'PNG · WebP · JPEG · SVG',
  data: 'JSON · CSV',
  text: 'Markdown · TXT',
  archive: 'ZIP',
};

export function findFormat(id: string): SupportedFormat | undefined {
  return SUPPORTED_FORMATS.find((f) => f.id === id);
}

export function findFormatByExtension(ext: string): SupportedFormat | undefined {
  return SUPPORTED_FORMATS.find((f) => f.extension === ext);
}
