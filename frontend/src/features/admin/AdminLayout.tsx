import { Outlet } from 'react-router';
import { RequireSession } from '../auth/RequireSession';
import { AdminTopNav } from './AdminTopNav';
import { RouteBaseContext } from '../../lib/routeBase';
import { ADMIN_ROUTES } from '../../routes';
import { useFitScale } from '../../layouts/useFitScale';

/**
 * Admin shell: the admin top bar (Figma 2370:7471) plus the routed /admin screen.
 * Same fit-to-window scaling as AppLayout: drawn at the Figma frame size and scaled
 * with CSS zoom, with the canvas widened to the window's aspect ratio.
 */
export function AdminLayout() {
  const scale = useFitScale();

  return (
    <RequireSession roles={['ADMIN']}>
      <RouteBaseContext value={ADMIN_ROUTES.root}>
        <div className="h-dvh w-dvw overflow-hidden bg-surface">
          <div
            className="relative flex flex-col overflow-hidden"
            style={{ zoom: scale, width: `calc(100dvw / ${scale})`, height: `calc(100dvh / ${scale})` }}
          >
            <AdminTopNav />
            {/* isolate keeps page layers (map panes, overlays) below the top bar. */}
            <main className="relative isolate min-h-0 flex-1 overflow-auto">
              {/* Shared public pages build their links under /admin while shown here. */}
              <Outlet />
            </main>
          </div>
        </div>
      </RouteBaseContext>
    </RequireSession>
  );
}
