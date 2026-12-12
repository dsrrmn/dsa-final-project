import { useEffect } from 'react';
import { Outlet } from 'react-router';
import { clearSignOutDestination } from '../features/auth/session';
import { TopNav } from '../components/TopNav';
import { useFitScale } from './useFitScale';

/**
 * Shared shell: the global top navigation bar plus the routed screen.
 * The whole app is drawn at the Figma frame size and scaled with CSS zoom to fit the
 * window. The canvas is widened to the window's aspect ratio, so wide screens use the
 * extra width instead of showing empty bars.
 */
export function AppLayout() {
  const scale = useFitScale();

  // Once the public pages are up after Log out, logged-in pages ask to sign in again.
  useEffect(clearSignOutDestination, []);

  return (
    <div className="h-dvh w-dvw overflow-hidden bg-surface">
      <div
        className="relative flex flex-col overflow-hidden"
        style={{ zoom: scale, width: `calc(100dvw / ${scale})`, height: `calc(100dvh / ${scale})` }}
      >
        <TopNav />
        {/* isolate keeps page layers (map panes, overlays) below the nav bar. */}
        <main className="relative isolate min-h-0 flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
