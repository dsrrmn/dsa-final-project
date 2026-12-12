import { useCallback, useEffect, useRef, useState } from 'react';

interface AutoCarouselOptions {
  /** Time each slide stays before the next one, in ms. */
  intervalMs?: number;
  /** Length of the fade out (and fade in), in ms. Keep it in step with the CSS duration. */
  fadeMs?: number;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Looping carousel that keeps moving to the next slide on its own and fades between slides.
 * - Every `intervalMs` it fades out, switches slide, and fades back in. It never stops.
 * - The arrows (previous / next) still work; using them restarts the countdown, so a slide picked by hand stays the full time.
 * - With "reduce motion" turned on in the system settings, slides switch without the fade.
 */
export function useAutoCarousel(count: number, { intervalMs = 4000, fadeMs = 300 }: AutoCarouselOptions = {}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  /** Changes on every manual step, to restart the countdown. */
  const [restart, setRestart] = useState(0);
  const fadeTimer = useRef<number | undefined>(undefined);

  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      window.clearTimeout(fadeTimer.current);
      const move = () => setIndex((current) => (current + delta + count) % count);
      if (prefersReducedMotion()) {
        move();
        setVisible(true);
        return;
      }
      setVisible(false);
      fadeTimer.current = window.setTimeout(() => {
        move();
        setVisible(true);
      }, fadeMs);
    },
    [count, fadeMs],
  );

  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => go(1), intervalMs);
    return () => window.clearInterval(timer);
  }, [count, intervalMs, go, restart]);

  useEffect(() => () => window.clearTimeout(fadeTimer.current), []);

  const step = (delta: number) => {
    go(delta);
    setRestart((value) => value + 1);
  };

  return {
    /** Current slide (always inside 0..count-1). */
    index: count > 0 ? index % count : 0,
    /** False during the fade out; use it for the slide's opacity. */
    visible,
    previous: () => step(-1),
    next: () => step(1),
  };
}
