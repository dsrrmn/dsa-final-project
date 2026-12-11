import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ToastContext, type ToastOptions } from './toastContext';

interface Toast extends ToastOptions {
  id: number;
  message: string;
}

/** How long a notice stays; long enough to press Undo. */
const VISIBLE_MS = 6000;

const TONE: Record<NonNullable<ToastOptions['tone']>, string> = {
  success: 'bg-navy text-white',
  info: 'bg-navy text-white',
  error: 'bg-red-700 text-white',
};

/**
 * Notices for the Inventory pages: one at a time at the bottom centre, read out by screen readers,
 * gone after a few seconds or when closed. A notice can carry one action (e.g. Undo after Archive).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);

  const show = useCallback((message: string, options: ToastOptions = {}) => {
    setBusy(false);
    setToast({ id: nextId.current++, message, ...options });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast((current) => (current?.id === toast.id ? null : current)), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const runAction = async () => {
    if (!toast?.action) return;
    setBusy(true);
    try {
      await toast.action.onClick();
      setToast(null);
    } catch (err) {
      setToast({
        id: nextId.current++,
        message: err instanceof Error ? err.message : `Could not ${toast.action.label.toLowerCase()}`,
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-100 flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className={`pointer-events-auto flex max-w-xl items-center gap-4 rounded-card px-4.5 py-3 text-subtitle font-semibold shadow-[0_12px_32px_0_rgb(5_26_48/0.28)] ${TONE[toast.tone ?? 'success']}`}
          >
            <span className="min-w-0 flex-1">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void runAction()}
                className="cursor-pointer rounded-md px-2 py-1 font-bold text-white underline underline-offset-4 hover:bg-white/15 disabled:opacity-60"
              >
                {busy ? '...' : toast.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setToast(null)}
              className="cursor-pointer rounded-md px-1.5 text-lg leading-none text-white/80 hover:bg-white/15"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
