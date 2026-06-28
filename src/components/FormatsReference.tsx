import { SUPPORTED_FORMATS, CATEGORY_LABEL } from '../utils/formats';

/**
 * Discoverable strip of supported formats, organised by category. Replaces the
 * generic 4-feature-cards layout with reference information that is actually
 * useful to a first-time visitor considering whether the tool covers their
 * use case.
 */
export function FormatsReference() {
  const grouped = SUPPORTED_FORMATS.reduce<Record<string, typeof SUPPORTED_FORMATS>>(
    (acc, fmt) => {
      (acc[fmt.type] ??= []).push(fmt);
      return acc;
    },
    {},
  );

  return (
    <section
      aria-label="Supported formats"
      className="rounded-2xl hairline bg-white/60 dark:bg-neutral-950/60 p-4 sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
          Supported formats
        </h2>
        <p className="text-[11px] text-stone-400 dark:text-stone-500">
          Running in your browser. No upload.
        </p>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
        {Object.entries(grouped).map(([type, formats]) => (
          <div key={type}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {CATEGORY_LABEL[type]}
            </p>
            <p className="mt-1 flex flex-wrap gap-x-1 text-stone-700 dark:text-stone-300">
              {formats.map((f, i) => (
                <span key={f.id} className="inline-flex items-center">
                  <span className="font-medium">{f.short}</span>
                  {i < formats.length - 1 && <span className="mx-1 text-stone-300 dark:text-neutral-700">·</span>}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
