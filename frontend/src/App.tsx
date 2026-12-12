import { lazy, Suspense } from 'react';
import { useIsMobile } from './mobile/useIsMobile';

// Each view is its own download: a phone only fetches the mobile app, a laptop only the desktop one.
const DesktopApp = lazy(() => import('./DesktopApp').then((module) => ({ default: module.DesktopApp })));
const MobileApp = lazy(() => import('./mobile/MobileApp').then((module) => ({ default: module.MobileApp })));

/** Below 768px wide the mobile view is shown; at 768px and wider, the desktop view. */
export function App() {
  const isMobile = useIsMobile();

  return <Suspense fallback={null}>{isMobile ? <MobileApp /> : <DesktopApp />}</Suspense>;
}
