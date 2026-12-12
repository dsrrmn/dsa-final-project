import { useEffect, type RefObject } from 'react';

/** While open, a pointer press outside `ref` calls `close` (dropdown menus). */
export function useCloseOnOutside(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) close();
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [ref, open, close]);
}
