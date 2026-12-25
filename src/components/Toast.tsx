import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import type { ToastMessage } from '../store/useCareFlowStore';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const toneStyles: Record<ToastMessage['tone'], string> = {
    success: 'bg-success-bg text-success-fg border-success/25',
    info: 'bg-surface-lowest text-on-surface border-outline-variant',
    warning: 'bg-warning-bg text-warning-fg border-warning/25',
    error: 'bg-error-container text-on-error-container border-error/25',
  };

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
      ? AlertTriangle
      : toast.tone === 'error'
      ? XCircle
      : Info;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        role="status"
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 shadow-md ${toneStyles[toast.tone]}`}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="text-[13px] font-medium leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-auto rounded p-0.5 opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
