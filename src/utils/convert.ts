import JSZip from 'jszip';
import type { ConversionOptions, SupportedFormat } from '../types';
import { DEFAULT_OPTIONS } from '../types';
import { SUPPORTED_FORMATS, findFormat as findFormatInFormats } from './formats';
import { csvOptionsFrom, csvToJson, jsonToCsv } from './csv';
import { getFileExtension } from './format';

// Re-export `findFormat` from formats so existing imports (and tests) keep working.
export const findFormat = findFormatInFormats;

export class ConversionError extends Error {
  readonly code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = 'ConversionError';
    this.code = code;
  }
}

export interface ConvertOptions extends Partial<ConversionOptions> {
  extraFiles?: File[];
  /** Optional progress callback — invoked with a 0..1 fraction. */
  onProgress?: (fraction: number) => void;
}

/** Default lossy image quality (kept as a named constant for clarity). */
export const DEFAULT_IMAGE_QUALITY = DEFAULT_OPTIONS.quality;

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new ConversionError('Failed to read file.', 'READ_FAILED'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new ConversionError('Failed to read file.', 'READ_FAILED'));
    reader.readAsText(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(
        new ConversionError(
          'Could not decode this image. The file may be unsupported, corrupt, or use a codec the browser cannot decode (e.g. HEIC on older browsers).',
          'DECODE_FAILED',
        ),
      );
    img.src = src;
  });
}

function xmlEscape(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Track the last reported fraction so callers always see a monotonic curve
 * even when sub-systems (HEIC decode, archive compression) report absolute
 * values that would otherwise regress when control returns to the outer
 * `convertImage`.
 */
let lastProgress = 0;
function reportProgress(onProgress: ((f: number) => void) | undefined, fraction: number) {
  if (!onProgress || !Number.isFinite(fraction)) return;
  const clamped = Math.max(0, Math.min(1, fraction));
  // Never move backward — the user's progress bar must always feel forward.
  if (clamped < lastProgress) return;
  lastProgress = clamped;
  onProgress(clamped);
}

/** Reset between top-level conversion runs (called by `triggerConvert`). */
export function resetProgressTracking() {
  lastProgress = 0;
}

/**
 * HEIC/HEIF files (Apple's default image container) can't be decoded by the
 * browser's standard `<img>` pipeline. We lazy-load heic2any — a WASM module
 * that wraps libheif — only when the user actually drops one of these files.
 * The decoded output is a PNG that flows through the rest of the existing
 * image pipeline, so the user gets the same target picker / quality slider
 * UX as for any other input.
 *
 * Progress reports use sub-ranges inside `[0, 0.5]` so the outer
 * `convertImage` can resume from `0.55+` without snapping backward.
 */
export async function decodeHeicIfNeeded(
  file: File,
  fileExt: string,
  onProgress?: (f: number) => void,
): Promise<File> {
  if (fileExt !== 'heic' && fileExt !== 'heif') return file;
  reportProgress(onProgress, 0.05);
  let heic2any: (opts: { blob: Blob; toType: string; quality?: number }) => Promise<Blob | Blob[]>;
  try {
    const mod = (await import('heic2any')) as {
      default: (opts: { blob: Blob; toType: string; quality?: number }) => Promise<Blob | Blob[]>;
    };
    heic2any = mod.default;
  } catch (err) {
    throw new ConversionError(
      'Could not load the HEIC decoder (your network blocked the WASM module). Refresh and try again.',
      'HEIC_LOAD_FAILED',
    );
  }
  reportProgress(onProgress, 0.2);
  try {
    const raw = await heic2any({ blob: file, toType: 'image/png', quality: DEFAULT_OPTIONS.quality });
    const blob = Array.isArray(raw) ? raw[0] : raw;
    reportProgress(onProgress, 0.5);
    const newName = file.name.replace(/\.hei[cf]$/i, '.png');
    return new File([blob], newName, { type: 'image/png' });
  } catch (err) {
    throw new ConversionError(
      'This HEIC/HEIF file could not be decoded. It may be password-protected, animated, or a variant this decoder does not support.',
      'HEIC_DECODE_FAILED',
    );
  }
}

export async function convertImage(
  file: File,
  fileExt: string,
  target: SupportedFormat,
  quality: number = DEFAULT_OPTIONS.quality,
  onProgress?: (f: number) => void,
): Promise<Blob> {
  // HEIC/HEIF are decoded first (consumes [0.05, 0.5]), then the rest of the
  // pipeline resumes from 0.55 and runs to 1.
  const decodedFile = await decodeHeicIfNeeded(file, fileExt, onProgress);
  const decodedExt = getFileExtension(decodedFile.name) || fileExt;
  file = decodedFile;
  fileExt = decodedExt;

  // SVG -> SVG: preserve XML, metadata, comments verbatim.
  if (fileExt === 'svg' && target.id === 'svg') {
    reportProgress(onProgress, 0.7);
    const text = await readFileAsText(file);
    reportProgress(onProgress, 1);
    return new Blob([text], { type: target.mimeType });
  }

  let imgSrc: string;
  if (fileExt === 'svg') {
    const svgText = await readFileAsText(file);
    imgSrc = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  } else {
    imgSrc = await readFileAsDataURL(file);
  }
  reportProgress(onProgress, 0.55);

  const img = await loadImage(imgSrc);
  reportProgress(onProgress, 0.75);

  if (target.id === 'svg') {
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 600;
    const escapedHref = xmlEscape(imgSrc);
    const svg = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' +
        w +
        ' ' +
        h +
        '" width="' +
        w +
        '" height="' +
        h +
        '">',
      '  <image xlink:href="' +
        escapedHref +
        '" width="' +
        w +
        '" height="' +
        h +
        '"/>',
      '</svg>',
    ].join('\n');
    reportProgress(onProgress, 1);
    return new Blob([svg], { type: 'image/svg+xml' });
  }

  // raster -> raster: re-encode through canvas
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ConversionError('Canvas 2D context unavailable in this browser.', 'CANVAS_CTX');

  // JPEG has no alpha — flatten over white to avoid a black backdrop.
  if (target.id === 'jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);

  reportProgress(onProgress, 0.9);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          reportProgress(onProgress, 1);
          resolve(result);
        } else {
          reject(new ConversionError('Image encoding failed.', 'ENCODE_FAILED'));
        }
      },
      target.mimeType,
      quality,
    );
  });
}

export async function convertData(
  file: File,
  fileExt: string,
  target: SupportedFormat,
  options: ConvertOptions = {},
): Promise<Blob> {
  const text = await readFileAsText(file);
  if (target.id === 'json' && fileExt === 'csv') {
    const out = csvToJson(text, csvOptionsFrom({ ...DEFAULT_OPTIONS, ...options }));
    return new Blob([out], { type: 'application/json' });
  }
  if (target.id === 'csv' && fileExt === 'json') {
    return new Blob([jsonToCsv(text)], { type: 'text/csv' });
  }
  // Pass-through with the target's correct MIME (txt ↔ md, etc.)
  return new Blob([text], { type: target.mimeType });
}

export async function convertArchive(
  file: File,
  target: SupportedFormat,
  extraFiles: File[] = [],
  onProgress?: (f: number) => void,
): Promise<Blob> {
  if (target.id !== 'zip') {
    throw new ConversionError('Only ZIP format is supported for archives.', 'UNSUPPORTED_ARCHIVE');
  }
  const zip = new JSZip();
  zip.file(file.name, file);
  for (const f of extraFiles) zip.file(f.name, f);
  reportProgress(onProgress, 0.2);
  return zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    },
    (meta) => reportProgress(onProgress, 0.2 + (meta.percent / 100) * 0.8),
  );
}

export async function convertFile(
  file: File,
  target: SupportedFormat,
  options: ConvertOptions = {},
): Promise<Blob> {
  const ext = getFileExtension(file.name);
  if (!ext) {
    throw new ConversionError(
      'File has no extension we recognise. Rename the file to include one (e.g. photo.png).',
      'NO_EXTENSION',
    );
  }

  switch (target.type) {
    case 'image':
      return convertImage(
        file,
        ext,
        target,
        options.quality ?? DEFAULT_OPTIONS.quality,
        options.onProgress,
      );
    case 'data':
    case 'text':
      return convertData(file, ext, target, options);
    case 'archive':
      return convertArchive(file, target, options.extraFiles, options.onProgress);
    default:
      throw new ConversionError('Unsupported target type: ' + target.type, 'UNSUPPORTED_TYPE');
  }
}

/**
 * Pick a sensible default output for a freshly selected source file. Tries to
 * be a useful "convert to" rather than "convert to itself" — flipping JSON↔CSV,
 * Markdown↔TXT, and for images picking the first same-type alternative.
 */
export function suggestTargetFormat(fileName: string): string | null {
  const ext = getFileExtension(fileName);
  if (!ext) return null;
  const source = SUPPORTED_FORMATS.find((f) => f.extension === ext);
  if (!source) return null;
  if (source.type === 'archive') return null;
  if (source.type === 'data') {
    return source.id === 'json' ? 'csv' : 'json';
  }
  if (source.type === 'text') {
    return source.id === 'md' ? 'txt' : 'md';
  }
  // images: pick the first targetable (.not inputOnly) alternative in declaration order.
  const alternative = SUPPORTED_FORMATS.find(
    (f) => f.type === source.type && f.id !== source.id && !f.inputOnly,
  );
  return alternative?.id ?? null;
}
