import { useEffect } from 'react';

/** Detail screens open from further down the dashboard, so start them at the top. */
export function useScrollToTop() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
}
