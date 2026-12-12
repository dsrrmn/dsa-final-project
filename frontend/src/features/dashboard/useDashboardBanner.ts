import { useMatch } from 'react-router';
import { useReliefStatus } from '../../lib/reliefBanner';

type DashboardBanner = 'weather' | 'queue' | 'register';

interface DashboardPaths {
  dashboard: string;
  dashboardTyphoon: string;
  dashboardNoRegistry: string;
}

/**
 * Which banner a dashboard shows under its stat cards, and the path its overlays open under:
 * - …/typhoon-no-registry: Register Now banner.
 * - …/typhoon: Now Serving.
 * - once the admin turns on the relief goods banner: Register Now while nobody has requested
 *   relief goods yet, then Now Serving (with Up next) once there are requests.
 * - otherwise: the weather card.
 * The switch and the request count come from the server (GET /api/relief-requests/registration-status).
 */
export function useDashboardBanner(paths: DashboardPaths) {
  const afterTyphoon = useMatch(`${paths.dashboardTyphoon}/*`) !== null;
  const noRegistry = useMatch(`${paths.dashboardNoRegistry}/*`) !== null;
  const reliefStatus = useReliefStatus();
  const reliefActive = reliefStatus?.open ?? false;

  const base = noRegistry ? paths.dashboardNoRegistry : afterTyphoon ? paths.dashboardTyphoon : paths.dashboard;
  const hasRequests = (reliefStatus?.waiting ?? 0) > 0;

  let banner: DashboardBanner = 'weather';
  if (noRegistry) banner = 'register';
  else if (afterTyphoon) banner = 'queue';
  else if (reliefActive) banner = hasRequests ? 'queue' : 'register';
  return { base, banner };
}
