import { createContext, useContext } from 'react';

export interface ToastOptions {
  /** "error" shows the notice in red; default is a neutral success notice. */
  tone?: 'success' | 'error' | 'info';
  /** Optional button in the notice, e.g. Undo. */
  action?: { label: string; onClick: () => void | Promise<void> };
}

export type ShowToast = (message: string, options?: ToastOptions) => void;

export const ToastContext = createContext<ShowToast>(() => {});

/** Shows a short notice at the bottom of the screen (saved, archived, export started...). */
export function useToast(): ShowToast {
  return useContext(ToastContext);
}
