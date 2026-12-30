import {Check, X} from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({toast, onDismiss}: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm animate-gentle-in"
    >
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#261921] dark:bg-[#322031] border border-[#422B3A] dark:border-[#5D3956] text-[#FBF7F8] shadow-[0_14px_36px_-12px_rgba(38,25,33,0.5)]">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#2E7D67]/40 text-[#9FE4CE] shrink-0">
          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
        </span>
        <p className="text-sm leading-snug">{toast.message}</p>
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="text-xs font-semibold text-[#F59AB4] underline underline-offset-4 hover:text-white whitespace-nowrap shrink-0 cursor-pointer ml-1"
          >
            {toast.actionLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1 text-[#CBB7C2] hover:text-white transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
