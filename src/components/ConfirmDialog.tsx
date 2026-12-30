import {useEffect} from 'react';
import {X} from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'neutral';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'neutral',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1219]/45 dark:bg-black/65 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1D1622] border border-[#E6D7DF] dark:border-[#34283B] shadow-[0_20px_50px_-20px_rgba(38,25,33,0.35)] p-6 animate-gentle-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-dialog-title"
            className="font-display text-xl font-semibold text-[#261921] dark:text-[#F6EDF2]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="p-1.5 -mr-1.5 -mt-1.5 rounded-full text-[#614E58] dark:text-[#B8A5B0] hover:text-[#261921] dark:hover:text-white hover:bg-[#F6EDF2] dark:hover:bg-[#2C2133] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#614E58] dark:text-[#B8A5B0]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full border border-[#E6D7DF] dark:border-[#41324A] bg-[#FBF7F8] dark:bg-[#261D2C] text-sm font-medium text-[#261921] dark:text-[#F6EDF2] hover:bg-[#F3EBF0] dark:hover:bg-[#312639] transition-colors cursor-pointer whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-full text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap ${
              tone === 'danger'
                ? 'bg-[#B03D2F] hover:bg-[#963125]'
                : 'cta-bordeaux'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
