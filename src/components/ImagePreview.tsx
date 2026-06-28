import { useEffect, useState } from 'react';
import { Image as ImageIcon, Maximize2, FileText } from 'lucide-react';
import { formatFileSize } from '../utils/format';
import { cn } from '../utils/cn';

interface ImagePreviewProps {
  file: File;
  /** Compact mode is a thumbnail + filename + size, used inside drop zone. */
  compact?: boolean;
}

interface Dimensions {
  width: number;
  height: number;
}

export function ImagePreview({ file, compact = false }: ImagePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);
  const [isImage, setIsImage] = useState(true);

  useEffect(() => {
    const maybeImage = /^image\//.test(file.type) || /\.(png|jpe?g|webp|svg)$/i.test(file.name);
    setIsImage(maybeImage);

    if (!maybeImage) {
      setPreviewUrl(null);
      setDimensions(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => setDimensions(null);
    img.src = url;

    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (compact) {
    return (
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={cn(
            'shrink-0 grid place-items-center rounded-md overflow-hidden ring-1 ring-stone-200 dark:ring-neutral-800',
            isImage && previewUrl ? 'h-12 w-12 bg-stone-100 dark:bg-neutral-900' : 'h-12 w-12 bg-stone-100 dark:bg-neutral-900 text-stone-400',
          )}
        >
          {isImage && previewUrl ? (
            <img src={previewUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <FileText className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100" title={file.name}>
            {file.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-stone-500 dark:text-stone-400">
            <span>{formatFileSize(file.size)}</span>
            {dimensions && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                {dimensions.width} × {dimensions.height}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-2xl bg-white dark:bg-neutral-950 hairline">
      <div className="flex items-center gap-3">
        <div className="relative shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-stone-100 dark:bg-neutral-900 ring-1 ring-stone-200/70 dark:ring-neutral-800">
          {previewUrl ? (
            <img src={previewUrl} alt={file.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full grid place-items-center text-stone-400">
              <ImageIcon className="w-7 h-7" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="text-sm font-semibold text-stone-800 dark:text-stone-100 truncate" title={file.name}>
            {file.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-stone-600 dark:text-stone-400">
            <span>{formatFileSize(file.size)}</span>
            {dimensions && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                {dimensions.width} × {dimensions.height}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
