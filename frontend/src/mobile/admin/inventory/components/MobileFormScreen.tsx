import { useEffect, useRef, type ReactNode } from 'react';

interface MobileFormScreenProps {
  titleId: string;
  /** Shown at the top right, e.g. the Add bundle X. */
  closeButton?: ReactNode;
  children: ReactNode;
  /** Cancel and the main button, pinned to the bottom. */
  footer: ReactNode;
  onClose: () => void;
  /** Asked before Escape closes the screen; return false to keep it open. */
  canClose?: () => boolean;
}

/**
 * Full-screen form under the app bar (Figma Mobile · Add item / Edit item / Add bundle):
 * the fields scroll, and Cancel plus the main button stay pinned at the bottom. Escape closes it.
 */
export function MobileFormScreen({ titleId, closeButton, children, footer, onClose, canClose }: MobileFormScreenProps) {
  // Latest canClose in a ref, so typing (a new function each render) does not re-run the effect.
  const canCloseRef = useRef(canClose);
  useEffect(() => {
    canCloseRef.current = canClose;
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && (!canCloseRef.current || canCloseRef.current())) onClose();
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="fixed inset-x-0 top-mobile-bar bottom-0 z-30 flex flex-col bg-inv-page">
      <div className="relative flex flex-1 flex-col gap-4 overflow-y-auto px-4 pt-6 pb-6">
        {closeButton}
        {children}
      </div>
      <div className="flex shrink-0 gap-2.5 border-t border-mobile-tab-border bg-white px-4 pt-4 pb-4">{footer}</div>
    </div>
  );
}

