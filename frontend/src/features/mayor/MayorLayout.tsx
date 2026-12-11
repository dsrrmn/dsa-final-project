import { Outlet } from 'react-router';
import { RequireSession } from '../auth/RequireSession';
import { MayorTopNav } from './MayorTopNav';
import { RouteBaseContext } from '../../lib/routeBase';
import { MAYOR_ROUTES } from '../../routes';
import { useFitScale } from '../../layouts/useFitScale';

/**
 * Mayor shell: the Mayor top bar (Figma 282:2833) plus the routed /mayor screen.
 * Same fit-to-window scaling as AppLayout and AdminLayout (1440px canvas, CSS zoom).
 */
export function MayorLayout() {
  const scale = useFitScale();

  return (
    <RequireSession roles={['ADMIN', 'MAYOR']}>
      <RouteBaseContext value={MAYOR_ROUTES.root}>
        <div className="h-dvh w-dvw overflow-hidden bg-surface">
          <div
            className="relative flex flex-col overflow-hidden"
            style={{ zoom: scale, width: `calc(100dvw / ${scale})`, height: `calc(100dvh / ${scale})` }}
          >
            <MayorTopNav />
            {/* isolate keeps page layers (pop-ups) below the top bar. */}
            <main className="relative isolate min-h-0 flex-1 overflow-auto">
              <Outlet />
            </main>
          </div>
        </div>
      </RouteBaseContext>
    </RequireSession>
  );
}
