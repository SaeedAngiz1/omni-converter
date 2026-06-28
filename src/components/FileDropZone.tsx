import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, X, FilePlus, FileText, Sparkles } from 'lucide-react';
import { cn } from '../utils/cn';
import { formatFileSize, getFileExtension } from '../utils/format';
import { findFormatByExtension } from '../utils/formats';
import { MAX_FILE_SIZE } from './dropZoneConstants';
import { ImagePreview } from './ImagePreview';

interface FileDropZoneProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  onError?: (message: string) => void;
  hasError?: boolean;
  maxSizeBytes?: number;
  /** Optional helper rendered next to the file chip when a file is loaded. */
  trailing?: React.ReactNode;
}

const DEFAULT_ACCEPT =
  'image/png,image/jpeg,image/webp,image/svg+xml,' +
  'image/svg+xml;charset=utf-8,' +
  'text/csv,application/json,text/plain,text/markdown,application/zip,' +
  '.png,.jpg,.jpeg,.webp,.svg,.csv,.json,.txt,.md,.zip';

export function FileDropZone({
  file,
  onFileChange,
  onError,
  hasError = false,
  maxSizeBytes = MAX_FILE_SIZE,
  trailing,
}: FileDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validate = useCallback(
    (f: File): string | null => {
      if (f.size === 0) return 'File is empty.';
      if (f.size > maxSizeBytes) {
        return 'File is ' + formatFileSize(f.size) + ' — the limit is ' + formatFileSize(maxSizeBytes) + '.';
      }
      const ext = getFileExtension(f.name);
      if (!ext || !findFormatByExtension(ext)) {
        return 'Unsupported file type ".' + (ext || 'none') + '". Try PNG, JPG, WebP, SVG, JSON, CSV, TXT, MD, or ZIP.';
      }
      return null;
    },
    [maxSizeBytes],
  );

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const f = files[0];
      const err = validate(f);
      if (err) {
        onError?.(err);
        return;
      }
      onFileChange(f);
      // Allow re-selecting the same file later
      if (inputRef.current) inputRef.current.value = '';
    },
    [onError, onFileChange, validate],
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles],
  );

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (dropZoneRef.current && e.relatedTarget && dropZoneRef.current.contains(e.relatedTarget as Node)) {
      return;
    }
    setIsDragOver(false);
  }, []);

  useEffect(() => {
    const onDragEndWindow = () => setIsDragOver(false);
    window.addEventListener('dragend', onDragEndWindow);
    return () => window.removeEventListener('dragend', onDragEndWindow);
  }, []);

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputRef.current?.click();
    }
  }, []);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div
      ref={dropZoneRef}
      role="button"
      tabIndex={0}
      aria-label={
        file
          ? 'Selected file ' + file.name + ', ' + formatFileSize(file.size) + '. Press Enter to change.'
          : 'Click, tap, or drop a file. Supported: images (PNG, JPG, WebP, SVG), JSON, CSV, Markdown, plain text, ZIP.'
      }
      className={cn(
        'group relative overflow-hidden rounded-2xl transition-all duration-200 cursor-pointer',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/30 focus-visible:ring-offset-2 dark:focus-visible:ring-stone-100/30 dark:focus-visible:ring-offset-neutral-950',
        !isDragOver && !file && !hasError && 'hairline bg-white dark:bg-neutral-950 hover:border-stone-400 dark:hover:border-neutral-700',
        !isDragOver && file && !hasError && 'hairline bg-white dark:bg-neutral-950',
        isDragOver && 'border-2 border-dashed border-stone-900 dark:border-stone-100 bg-stone-100/70 dark:bg-neutral-900/70 scale-[1.005]',
        hasError && !isDragOver && 'border-2 border-dashed border-red-400/70 dark:border-red-500/70 bg-red-50/30 dark:bg-red-950/20',
      )}
      onClick={openPicker}
      onKeyDown={onKeyDown}
      onDrop={onDrop}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <input
        ref={inputRef}
        id="fileInput"
        type="file"
        accept={DEFAULT_ACCEPT}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        aria-hidden="true"
      />

      {file ? (
        // Loaded state: file chip + small actions
        <div className="flex items-start gap-3 p-4 sm:p-5">
          <div className="flex-1 min-w-0">
            <ImagePreview file={file} compact />
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFileChange(null);
              }}
              aria-label="Remove selected file"
              className="p-1.5 rounded-md text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            {trailing}
          </div>
        </div>
      ) : (
        // Empty state
        <div className="relative px-6 py-10 sm:py-12">
          <div className="absolute inset-0 dot-grid opacity-60 pointer-events-none" aria-hidden="true" />
          <div className="relative flex flex-col items-center text-center space-y-4">
            <div
              className={cn(
                'grid place-items-center rounded-full ring-1 transition-all duration-200',
                !isDragOver && !hasError && 'h-12 w-12 bg-stone-900 text-stone-50 ring-stone-900 group-hover:scale-105',
                isDragOver && 'h-14 w-14 bg-emerald-600 text-white ring-emerald-600 scale-110',
                hasError && !isDragOver && 'h-12 w-12 bg-red-600 text-white ring-red-600',
              )}
              aria-hidden="true"
            >
              {isDragOver ? (
                <FilePlus className="h-5 w-5" />
              ) : hasError ? (
                <FileText className="h-5 w-5" />
              ) : (
                <Upload className="h-5 w-5" />
              )}
            </div>

            <div className="space-y-1 max-w-md">
              <p className="text-base sm:text-lg font-semibold text-stone-900 dark:text-stone-100">
                {isDragOver ? 'Release to add this file' : 'Drop a file here, or click to browse'}
              </p>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                Images (PNG, JPG, WebP, SVG), JSON, CSV, Markdown, plain text, ZIP
                {' — up to '}{formatFileSize(maxSizeBytes)}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-stone-400 dark:text-stone-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900">Ctrl</kbd>
                <span>+</span>
                <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900">V</kbd>
                to paste
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Or try a sample below
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Re-export so the picker cap is reachable in one place for callers.
export { MAX_FILE_SIZE };
