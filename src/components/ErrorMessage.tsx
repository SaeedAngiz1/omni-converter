import { AlertCircle, X } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorMessage({ message, onDismiss }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="animate-fade-down flex items-start justify-between gap-3 rounded-xl hairline bg-red-50/70 dark:bg-red-950/30 p-3 sm:p-4"
    >
      <div className="flex items-start gap-3 min-w-0">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
        <p className="text-sm font-medium text-red-700 dark:text-red-300 break-words">{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="p-1 rounded-md text-red-500/70 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-950/60 dark:hover:text-red-300 shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
