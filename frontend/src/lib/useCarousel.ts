import { useState } from 'react';

/** Index for a looping carousel with previous / next steps. */
export function useCarousel(count: number) {
  const [index, setIndex] = useState(0);
  const step = (delta: number) => setIndex((current) => (current + delta + count) % count);
  return { index, previous: () => step(-1), next: () => step(1) };
}
