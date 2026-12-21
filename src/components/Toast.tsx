import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;
  const isError = toast.tone === 'error';

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)' }}
      className={`animate-toast-in fixed left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium shadow-lg backdrop-blur-md ${
        isError
          ? 'border-red-500/30 bg-[#1c1214]/95 text-red-200'
          : 'border-white/[0.12] bg-[#18181b]/95 text-[#f4f4f5]'
      }`}
    >
      {isError ? (
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
      )}
      <span className="truncate">{toast.text}</span>
    </div>
  );
}
