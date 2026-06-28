import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DarkModeToggle } from './components/DarkModeToggle';
import { FileDropZone, MAX_FILE_SIZE } from './components/FileDropZone';
import { FormatPicker } from './components/FormatPicker';
import { OptionsPanel } from './components/OptionsPanel';
import { QualitySlider } from './components/QualitySlider';
import { ConvertButton } from './components/ConvertButton';
import { ResultDisplay } from './components/ResultDisplay';
import { ErrorMessage } from './components/ErrorMessage';
import { HistoryList } from './components/HistoryList';
import { FormatsReference } from './components/FormatsReference';
import { BrandMark, CreatedBy, PrivacyPill } from './components/BrandMark';
import { SamplePicker } from './components/SamplePicker';
import { convertFile, suggestTargetFormat, findFormat, ConversionError, resetProgressTracking } from './utils/convert';
import { findFormatByExtension } from './utils/formats';
import { getFileExtension, changeExtension } from './utils/format';
import { appendHistory, clearHistory, MAX_ENTRIES, readHistory } from './utils/history';
import type { ConversionOptions, ConversionResult, SupportedFormat, ConversionHistoryEntry } from './types';
import { DEFAULT_OPTIONS } from './types';
import type { SampleAsset } from './utils/samples';

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function App() {
  // ----- State -----
  const [file, setFile] = useState<File | null>(null);
  const [targetFormatId, setTargetFormatId] = useState<string>('');
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<ConversionOptions>(DEFAULT_OPTIONS);
  const [history, setHistory] = useState<ConversionHistoryEntry[]>(() => readHistory());
  const [showAllFormats, setShowAllFormats] = useState(false);

  // ----- Refs -----
  const requestRef = useRef(0);
  const conversionsRef = useRef(0); // increment to dedupe history IDs
  // Live-state mirrors used by the window-level keydown handler so it never
  // captures a stale closure when deps change.
  const fileRef = useRef<File | null>(null);
  const targetFormatIdRef = useRef<string>('');
  const optionsRef = useRef<ConversionOptions>(DEFAULT_OPTIONS);
  const convertLatestRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    fileRef.current = file;
  }, [file]);
  useEffect(() => {
    targetFormatIdRef.current = targetFormatId;
  }, [targetFormatId]);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  // ----- Derived -----
  const sourceFormat = useMemo(
    () => (file ? findFormatByExtension(getFileExtension(file.name)) ?? null : null),
    [file],
  );
  const targetFormat = useMemo(
    () => (targetFormatId ? findFormat(targetFormatId) : undefined),
    [targetFormatId],
  );
  const isSameAsSource = !!sourceFormat && !!targetFormat && sourceFormat.id === targetFormat.id;

  const showOptions = useMemo<Array<'prettyJson' | 'trimCsv'>>(() => {
    if (!file || !targetFormat) return [];
    const sourceExt = getFileExtension(file.name);
    if (targetFormat.id === 'json' && sourceExt === 'csv') return ['prettyJson', 'trimCsv'];
    if (targetFormat.id === 'csv' && sourceExt === 'json') return [];
    return [];
  }, [file, targetFormat]);

  const isLossyImageTarget =
    targetFormat?.type === 'image' && (targetFormat.id === 'jpeg' || targetFormat.id === 'webp');

  const availableTypes = useMemo<SupportedFormat['type'][] | undefined>(
    () => (sourceFormat ? [sourceFormat.type] : undefined),
    [sourceFormat],
  );

  // ----- File handlers -----
  const handleFileChange = useCallback((newFile: File | null) => {
    // Switching files must invalidate any in-flight conversion so a stale
    // result for the previous file never surfaces after a file change.
    requestRef.current += 1;
    setIsConverting(false);
    setProgress(null);
    setFile(newFile);
    setResult(null);
    setError(null);
    if (newFile) {
      setTargetFormatId(suggestTargetFormat(newFile.name) ?? '');
    } else {
      setTargetFormatId('');
    }
  }, []);

  const handleLoadedSample = useCallback(
    async (sample: SampleAsset) => {
      const f = await sample.load();
      handleFileChange(f);
      setTargetFormatId(sample.suggestedTargetId ?? suggestTargetFormat(f.name) ?? '');
    },
    [handleFileChange],
  );

  // ----- Convert (declared before any ref-sync effect that needs it) -----
  const triggerConvert = useCallback(async () => {
    const f = fileRef.current;
    const targetId = targetFormatIdRef.current;
    const opts = optionsRef.current;

    if (!f || !targetId || isConverting) return;
    const format = findFormat(targetId);
    if (!format) {
      setError('Pick an output format first.');
      return;
    }

    requestRef.current += 1;
    const token = requestRef.current;
    setIsConverting(true);
    setProgress(0.05);
    setError(null);
    resetProgressTracking();

    try {
      const blob = await convertFile(f, format, {
        ...opts,
        onProgress: (frac: number) => {
          if (token === requestRef.current) setProgress(clamp(frac, 0.05, 0.98));
        },
      });
      if (token !== requestRef.current) return;

      const resultName = changeExtension(f.name, format.extension);
      const finalResult: ConversionResult = { blob, name: resultName, size: blob.size };
      setResult(finalResult);
      setProgress(1);

      if (sourceFormat) {
        conversionsRef.current += 1;
        const entry: ConversionHistoryEntry = {
          id: 'c' + Date.now() + '-' + conversionsRef.current,
          sourceName: f.name,
          sourceSize: f.size,
          sourceFormat: sourceFormat.id,
          targetFormat: format.id,
          targetSize: blob.size,
          timestamp: Date.now(),
        };
        const next = appendHistory(entry);
        setHistory(next);
      }
    } catch (e) {
      let message = 'Something went wrong during conversion. Please try again.';
      if (e instanceof ConversionError) message = e.message;
      else if (e instanceof Error && e.message) message = e.message;
      if (token !== requestRef.current) return;
      setError(message);
    } finally {
      if (token === requestRef.current) {
        // Brief breather so the user sees the "Done" state before idle UI returns
        window.setTimeout(() => {
          if (token === requestRef.current) {
            setIsConverting(false);
            setProgress(null);
          }
        }, 220);
      }
    }
  }, [isConverting, sourceFormat]);

  // Mirror the latest closure for the keyboard shortcut.
  useEffect(() => {
    convertLatestRef.current = triggerConvert;
  }, [triggerConvert]);

  const reset = useCallback(() => {
    requestRef.current += 1; // invalidate any in-flight work
    setFile(null);
    setTargetFormatId('');
    setResult(null);
    setError(null);
    setProgress(null);
  }, []);

  const handleDismissError = useCallback(() => setError(null), []);

  // ----- Effects -----
  // Ctrl/Cmd+V: paste a file from the clipboard
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (!e.clipboardData) return;
      if (isConverting) return;
      const item = Array.from(e.clipboardData.items).find((i) => i.kind === 'file');
      if (!item) return;
      const f = item.getAsFile();
      if (!f) return;
      if (f.size === 0) {
        setError('Pasted file is empty.');
        return;
      }
      if (f.size > MAX_FILE_SIZE) {
        setError('Pasted file is too large.');
        return;
      }
      const ext = f.type.split('/')[1]?.split('+')[0] ?? 'png';
      const named = new File([f], 'pasted-' + Date.now() + '.' + ext, { type: f.type });
      e.preventDefault();
      handleFileChange(named);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileChange, isConverting]);

  // Cmd/Ctrl+Enter: shortcut to convert. Reads live state via refs to avoid stale closures.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key !== 'Enter') return;
      if (e.repeat) return;
      const active = document.activeElement;
      const tag = active?.tagName?.toLowerCase();
      // Don't fight a focused form control that already handles Enter.
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      e.preventDefault();
      if (!fileRef.current || !targetFormatIdRef.current) return;
      convertLatestRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Privacy promise: when this page is actually unloaded (tab close, browser
  // close, full reload, navigation to a non-blank target), the history key in
  // localStorage is wiped automatically. `pagehide` is the modern, reliable
  // event for this — it fires once on unload, does NOT re-fire on a subsequent
  // bfcache restore (so the wipe sticks), and is supported on mobile. Legal
  // pages are opened with target="_blank" so clicking them does NOT unload
  // this tab and does NOT trigger the wipe.
  useEffect(() => {
    const onPageHide = () => {
      clearHistory();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, []);

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen flex flex-col font-sans bg-stone-50/80 dark:bg-neutral-950 text-stone-900 dark:text-stone-100 transition-colors">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 dot-grid opacity-[0.4]" />

        <header className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-between px-4 sm:px-6 pt-5 sm:pt-8">
          <PrivacyPill />
          <div className="flex items-center gap-2">
            <DarkModeToggle />
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
          <section className="space-y-3 pt-2 sm:pt-4">
            <BrandMark size="lg" withMark />
            <p className="text-stone-600 dark:text-stone-300 text-base sm:text-lg max-w-xl text-balance">
              Convert images, JSON, CSV, Markdown and ZIP archives in your browser.
              No upload, no signup.
            </p>
            <p className="text-xs text-stone-400 dark:text-stone-500 inline-flex items-center gap-1.5 flex-wrap">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Drop a file or paste from clipboard with{' '}
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">Ctrl</kbd>
              <span>+</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">V</kbd>
            </p>
          </section>

          <section
            aria-label="Convert a file"
            className="rounded-3xl hairline bg-white/90 dark:bg-neutral-950/80 backdrop-blur-sm shadow-[0_1px_0_0_rgba(0,0,0,0.04)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.04)]"
          >
            <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
              <FileDropZone
                file={file}
                onFileChange={handleFileChange}
                onError={(msg) => setError(msg)}
                hasError={!!error}
                maxSizeBytes={MAX_FILE_SIZE}
              />

              {!file && <SamplePicker onSelect={handleLoadedSample} disabled={isConverting} />}

              {file && (
                <div className="space-y-5 sm:space-y-6 animate-fade-up">
                  <FormatPicker
                    value={targetFormatId}
                    onChange={setTargetFormatId}
                    disabled={!file || isConverting}
                    availableTypes={availableTypes}
                    sourceFile={file}
                    showAll={showAllFormats}
                    onToggleShowAll={() => setShowAllFormats((s) => !s)}
                  />

                  {(isLossyImageTarget || showOptions.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {isLossyImageTarget && (
                        <div className="rounded-xl bg-stone-50 dark:bg-neutral-900/60 hairline p-3 sm:p-4">
                          <QualitySlider
                            value={options.quality}
                            onChange={(v) => setOptions({ ...options, quality: v })}
                            disabled={isConverting}
                          />
                        </div>
                      )}
                      {showOptions.length > 0 && (
                        <OptionsPanel
                          options={options}
                          onChange={setOptions}
                          show={showOptions}
                        />
                      )}
                    </div>
                  )}

                  <ConvertButton
                    onClick={triggerConvert}
                    disabled={!file || !targetFormatId || isConverting}
                    isConverting={isConverting}
                    progress={progress}
                  />

                  {isSameAsSource && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 text-center -mt-2">
                      Heads up: re-encoding an already-compressed image uses a lossy round-trip.
                    </p>
                  )}
                </div>
              )}

              {error && <ErrorMessage message={error} onDismiss={handleDismissError} />}

              {result && (
                <ResultDisplay
                  name={result.name}
                  size={result.size}
                  blob={result.blob}
                  sourceSize={file ? file.size : undefined}
                  onReset={reset}
                  targetExtension={targetFormat?.extension}
                />
              )}
            </div>
          </section>

          <FormatsReference />
          <HistoryList entries={history} onChange={setHistory} />

          <footer className="pt-2 pb-6 flex flex-col items-center gap-2 text-xs text-stone-400 dark:text-neutral-500">
            <CreatedBy />
            <p className="opacity-80 max-w-xl text-center text-balance">
              Nothing leaves your device. Files convert entirely in your browser — no upload, no server, no
              analytics. The last {MAX_ENTRIES} conversions (just filenames, sizes and timestamps, never
              contents) sit in your browser's local storage and{' '}
              <strong>are wiped automatically the moment you close this tab</strong>.
            </p>
            <nav
              aria-label="Legal"
              className="flex items-center gap-3 text-[11px] underline-offset-2 hover:underline"
            >
              <a
                href="/terms.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-700 dark:hover:text-stone-200"
              >
                Terms of Service
              </a>
              <span aria-hidden="true" className="opacity-50">·</span>
              <a
                href="/privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-700 dark:hover:text-stone-200"
              >
                Privacy Policy
              </a>
            </nav>
          </footer>
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
