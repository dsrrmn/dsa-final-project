import { SyncedRouterProvider } from './components/SyncedRouterProvider';
import { router } from './router';

/** Desktop view entry, shown at 768px and wider. Loaded on demand, so phones never download it. */
export function DesktopApp() {
  return <SyncedRouterProvider router={router} />;
}
