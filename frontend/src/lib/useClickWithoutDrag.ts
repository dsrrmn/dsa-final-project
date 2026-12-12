import { useRef, type PointerEvent } from 'react';

/** Movement (px) after which a press counts as a drag or swipe, not a click. */
const DRAG_THRESHOLD = 6;

/**
 * Click handlers that ignore a click ending a drag or swipe, so dragging across a
 * carousel slide does not open it.
 */
export function useClickWithoutDrag(onClick: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = { x: event.clientX, y: event.clientY };
    },
    onClick: (event: { clientX: number; clientY: number; detail: number }) => {
      const from = start.current;
      start.current = null;
      // detail 0 = keyboard activation (Enter / Space): always a click.
      if (event.detail !== 0 && from) {
        const moved = Math.hypot(event.clientX - from.x, event.clientY - from.y);
        if (moved > DRAG_THRESHOLD) return;
      }
      onClick();
    },
  };
}
