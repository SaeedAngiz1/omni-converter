import Papa from 'papaparse';
import type { ConversionOptions } from '../types';
import { DEFAULT_OPTIONS } from '../types';

export interface CsvOptions {
  prettyJson: boolean;
  trimCsv: boolean;
}

/**
 * Convert CSV text to JSON.
 *
 * Default behavior matches the original implementation: pretty-printed with
 * 2-space indent, header row trimmed, whitespace around cell values trimmed.
 * Both behaviors can be disabled via options for callers who need them.
 */
export function csvToJson(text: string, opts: Partial<CsvOptions> = {}): string {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('CSV file is empty.');

  const { prettyJson, trimCsv } = { ...DEFAULT_OPTIONS, ...opts };

  const parsed = Papa.parse<Record<string, unknown>>(trimmed, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
    transform: (v) => (trimCsv && typeof v === 'string' ? v.trim() : v),
  });

  const fatal = parsed.errors.find(
    (e) => e.type === 'Delimiter' || e.type === 'Quotes' || e.type === 'FieldMismatch',
  );
  if (fatal) throw new Error(`CSV parse error: ${fatal.message}`);

  return JSON.stringify(parsed.data, null, prettyJson ? 2 : 0);
}

/**
 * Convert JSON text to CSV. The converter produces plain CSV without
 * pretty-printing (single-line header + rows). `prettyJson` flag is ignored
 * here — we surface it in the UI to indicate JSON output has a pretty knob.
 */
export function jsonToCsv(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('JSON content is empty.');

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    throw new Error(`Invalid JSON: ${(e as Error).message}`);
  }

  if (parsed === null || typeof parsed !== 'object') {
    throw new Error('JSON must be an object or array to convert to CSV.');
  }

  const array = Array.isArray(parsed) ? parsed : [parsed];
  if (array.length === 0) throw new Error('JSON array is empty.');

  return Papa.unparse(array as Record<string, unknown>[]);
}

/** Convenience: turn ConversionOptions into just the CSV-relevant keys. */
export function csvOptionsFrom(opts: ConversionOptions): CsvOptions {
  return { prettyJson: opts.prettyJson, trimCsv: opts.trimCsv };
}
