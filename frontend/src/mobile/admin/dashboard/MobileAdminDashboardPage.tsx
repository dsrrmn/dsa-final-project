import { useCallback } from 'react';
import { useMatch, useNavigate } from 'react-router';
import { useQueueStatus } from '../../../features/queue/useQueue';
import { useDashboardBanner } from '../../../features/dashboard/useDashboardBanner';
import { ADMIN_ROUTES, dashboardOverlayPath } from '../../../routes';
import { MobileQueueCard } from '../../features/dashboard/components/MobileQueueCard';
import { MobileRegisterCard } from '../../features/dashboard/components/MobileRegisterCard';
import { MobileStatCards } from '../../features/dashboard/components/MobileStatCards';
import { MobileWeatherCarousel } from '../../features/dashboard/components/MobileWeatherCarousel';
import { MobilePopulationPage } from '../../features/dashboard/population/MobilePopulationPage';
import { MobileWeatherPage } from '../../features/dashboard/weather/MobileWeatherPage';
import { MobileAdminIncidentsCard } from './MobileAdminIncidentsCard';
import { MobileInventoryTiles } from './MobileInventoryTiles';
import { MobileStockDistributionCard } from './MobileStockDistributionCard';

/**
 * Mobile admin Home, the same paths as the desktop admin dashboard:
 * - /admin/dashboard: Android - Admin Home – During Typhoon (Figma 1755:12414) with the weather card.
 * - /admin/dashboard/typhoon: after the typhoon (Figma 1753:29198), the Now Serving card instead.
 *   The Queue page's Activate Relief Goods Banner switch and /typhoon-no-registry work as on desktop.
 * Then inventory tiles, Incidents (tap to expand, View Report) and Stock distribution.
 * Weather details and Population open full screen, like the public mobile Home.
 */
export function MobileAdminDashboardPage() {
  const { base, banner } = useDashboardBanner(ADMIN_ROUTES);
  const queue = useQueueStatus();
  const navigate = useNavigate();
  const back = useCallback(() => navigate(base), [navigate, base]);
  const weatherOpen = useMatch(ADMIN_ROUTES.dashboardDuringTyphoon) !== null;
  const populationOpen = useMatch(dashboardOverlayPath(base, 'demographics')) !== null;

  if (weatherOpen) return <MobileWeatherPage onBack={back} />;
  if (populationOpen) return <MobilePopulationPage onBack={back} />;

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
      <MobileStatCards base={base} />
      {banner === 'register' && <MobileRegisterCard queueTo={ADMIN_ROUTES.queue} />}
      {banner === 'queue' && <MobileQueueCard status={queue.status} loading={queue.loading} queueTo={ADMIN_ROUTES.queue} />}
      {banner === 'weather' && <MobileWeatherCarousel weatherTo={ADMIN_ROUTES.dashboardDuringTyphoon} />}
      <MobileInventoryTiles />
      <MobileAdminIncidentsCard />
      <MobileStockDistributionCard />
    </div>
  );
}
