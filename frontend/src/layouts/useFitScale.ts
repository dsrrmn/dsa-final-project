import { useEffect, useState } from 'react';

/** Size of the Figma Desktop frames every screen is drawn for. */
const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 1024;

function measure() {
  return Math.min(window.innerWidth / DESIGN_WIDTH, window.innerHeight / DESIGN_HEIGHT);
}

/**
 * Scale factor that fits a 1440×1024 design into the browser window, so every
 * screen is visible without scrolling. Updates on resize and browser zoom.
 */
export function useFitScale() {
  const [scale, setScale] = useState(measure);

  useEffect(() => {
    const onResize = () => setScale(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return scale;
}
