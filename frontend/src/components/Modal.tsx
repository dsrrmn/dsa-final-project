import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Length of the open / close animation (--animate-dialog-in / -out in index.css). */
const ANIMATION_MS = 200;

interface ModalProps {
  /** Called on Escape (and on backdrop clicks with closeOnBackdrop). */
  onClose: () => void;
  /** id of the element that names the dialog. */
  labelledBy: string;
  /** Blur the screen underneath (Figma: 4px layer blur). The sidebar always stays sharp. */
  blurBackdrop?: boolean;
  /** Add the navy scrim used behind the first-aid panels. */
  tinted?: boolean;
  /** Let clicks outside the panel reach the screen underneath (its tabs and links keep working). */
  passThrough?: boolean;
  /** Close when the dimmed area around the panel is clicked. */
  closeOnBackdrop?: boolean;
  /**
   * Full dialog behavior: keep Tab inside the panel, lock page scrolling, give focus back
   * to the element that opened it, and fade + scale in and out.
   */
  contained?: boolean;
  /**
   * Asked before Escape or close() closes the dialog; return false to keep it open
   * (e.g. a form asks "Discard changes?").
   */
  canClose?: () => boolean;
  /** Panel content. A function gets a close() that plays the closing animation first. */
  children: ReactNode | ((close: () => void) => ReactNode);
}

/** Nearest scrolling ancestor (the app's <main>), so it can be locked while the dialog is open. */
function scrollParent(element: HTMLElement | null): HTMLElement | null {
  for (let node = element?.parentElement ?? null; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === 'auto' || overflowY === 'scroll') return node;
  }
  return null;
}

/** Overlay over the current screen. The screen underneath stays mounted. */
export function Modal({
  onClose,
  labelledBy,
  blurBackdrop = true,
  tinted = false,
  passThrough = false,
  closeOnBackdrop = false,
  contained = false,
  canClose,
  children,
}: ModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);

  // Keep the latest onClose and canClose in refs so `close` never changes. Callers often pass a new arrow
  // function on every render; if `close` changed with it, the focus effect below would re-run and pull focus
  // out of text boxes after every keystroke (and on every background refresh of the page).
  const onCloseRef = useRef(onClose);
  const canCloseRef = useRef(canClose);
  useEffect(() => {
    onCloseRef.current = onClose;
    canCloseRef.current = canClose;
  });

  const close = useCallback(() => {
    if (canCloseRef.current && !canCloseRef.current()) return;
    if (!contained) {
      onCloseRef.current();
      return;
    }
    setLeaving(true);
  }, [contained]);

  // Finish closing once the exit animation has played.
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => onCloseRef.current(), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  // Lock scrolling and return focus to the opener when the dialog goes away.
  // Runs before the focus effect below, so the opener is still the active element.
  useEffect(() => {
    if (!contained) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const scroller = scrollParent(backdropRef.current);
    const previous = { body: document.body.style.overflow, scroller: scroller?.style.overflow ?? '' };
    document.body.style.overflow = 'hidden';
    if (scroller) scroller.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous.body;
      if (scroller) scroller.style.overflow = previous.scroller;
      opener?.focus();
    };
  }, [contained]);

  // Focus the dialog once, when it opens. Re-focusing on later renders pulled focus out of the field
  // being typed in.
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // Stacked dialogs (Documents over Household Details): only the top one, last in the DOM, closes.
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs[dialogs.length - 1] !== dialogRef.current) return;
      close();
    };
    window.addEventListener('keydown', onKeyDown);

    const locked: { el: HTMLElement; overflow: string }[] = [];
    if (!contained && !passThrough) {
      const lock = (el: HTMLElement | null) => {
        if (!el) return;
        locked.push({ el, overflow: el.style.overflow });
        el.style.overflow = 'hidden';
      };
      lock(document.documentElement);
      lock(document.body);
      let parent = dialogRef.current?.parentElement?.parentElement ?? null;
      while (parent && parent !== document.body) {
        const style = window.getComputedStyle(parent);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          lock(parent);
        }
        parent = parent.parentElement;
      }
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      for (const entry of locked) {
        entry.el.style.overflow = entry.overflow;
      }
    };
  }, [close, contained, passThrough]);

  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!contained || event.key !== 'Tab' || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const backdrop = [
    blurBackdrop && 'backdrop-blur-xs',
    tinted && 'bg-scrim',
    passThrough && 'pointer-events-none',
    contained && (leaving ? 'animate-scrim-out' : 'animate-scrim-in'),
  ]
    .filter(Boolean)
    .join(' ');
  const motion = contained ? (leaving ? 'animate-dialog-out' : 'animate-dialog-in') : '';

  return (
    <div
      ref={backdropRef}
      // items-/justify-center-safe: a dialog taller than the screen starts at the top instead of being cut off above it.
      className={`absolute inset-0 z-20 flex items-center-safe justify-center-safe overflow-auto ${backdrop}`}
      onClick={closeOnBackdrop ? (event) => event.target === event.currentTarget && close() : undefined}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={!passThrough}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onKeyDown={trapTab}
        className={`pointer-events-auto outline-none ${motion}`}
      >
        {typeof children === 'function' ? children(close) : children}
      </div>
    </div>
  );
}
