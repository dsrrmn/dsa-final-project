import { useCallback } from 'react';
import { useMatch, useNavigate } from 'react-router';
import { useQueueStatus } from '../../../features/queue/useQueue';
import { ROUTES, dashboardOverlayPath } from '../../../routes';
import { MobileBarangayMapCard } from './components/MobileBarangayMapCard';
import { MobileEvacuationCard } from './components/MobileEvacuationCard';
import { MobileHotlinesCard } from './components/MobileHotlinesCard';
import { MobileIncidentsCard } from './components/MobileIncidentsCard';
import { MobileQueueCard } from './components/MobileQueueCard';
import { MobileRegisterCard } from './components/MobileRegisterCard';
import { MobileStatCards } from './components/MobileStatCards';
import { MobileWeatherCarousel } from './components/MobileWeatherCarousel';
import { SubmitIncidentFab } from './components/SubmitIncidentFab';
import { MobileMapPage } from './map/MobileMapPage';
import { MobilePopulationPage } from './population/MobilePopulationPage';
import { MobileWeatherPage } from './weather/MobileWeatherPage';
import { useDashboardBanner } from '../../../features/dashboard/useDashboardBanner';

/**
 * Mobile Home, both dashboards on one page like desktop:
 * - /dashboard: Android - Home (Figma 1710:14842) with the weather card.
 * - /dashboard/typhoon: Android - Home – After Typhoon (Figma 1736:15231), Now Serving card instead.
 *   The admin's Activate Relief Goods Banner switch shows it on /dashboard too.
 * - /dashboard/typhoon-no-registry: Register Now card (Figma 1907:22314).
 * The desktop overlays are full screens on mobile, on the same paths, with a back button:
 * - …/demographics?view=…: Population (Figma 1733:10784).
 * - …/barangay-map: the full-screen map (Figma 1710:14927).
 * - /dashboard/during-typhoon: weather details (Figma 1710:14946).
 */
export function MobileDashboardPage() {
  const { base, banner } = useDashboardBanner(ROUTES);
  const queue = useQueueStatus();
  const navigate = useNavigate();
  const back = useCallback(() => navigate(base), [navigate, base]);
  const weatherOpen = useMatch(ROUTES.dashboardDuringTyphoon) !== null;
  const mapOpen = useMatch(dashboardOverlayPath(base, 'barangay-map')) !== null;
  const populationOpen = useMatch(dashboardOverlayPath(base, 'demographics')) !== null;

  if (weatherOpen) return <MobileWeatherPage onBack={back} />;
  if (mapOpen) return <MobileMapPage onBack={back} />;
  if (populationOpen) return <MobilePopulationPage onBack={back} />;

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-24">
      <MobileStatCards base={base} />
      {banner === 'register' && <MobileRegisterCard />}
      {banner === 'queue' && <MobileQueueCard status={queue.status} loading={queue.loading} />}
      {banner === 'weather' && <MobileWeatherCarousel weatherTo={ROUTES.dashboardDuringTyphoon} />}
      <MobileHotlinesCard />
      <MobileEvacuationCard />
      <MobileBarangayMapCard base={base} />
      <MobileIncidentsCard />
      <SubmitIncidentFab />
    </div>
  );
}
