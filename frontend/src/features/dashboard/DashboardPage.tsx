import { useCallback } from 'react';
import { useMatch, useNavigate } from 'react-router';
import { PageHeader } from '../../components/PageHeader';
import { useQueueStatus } from '../queue/useQueue';
import { ROUTES, dashboardOverlayPath } from '../../routes';
import { BarangayMap } from './components/BarangayMap';
import { BarangayMapModal } from './components/BarangayMapModal';
import { DemographicCards } from './components/DemographicCards';
import { DemographicsModal } from './components/demographics/DemographicsModal';
import { HotlinesPanel } from './components/HotlinesPanel';
import { IncidentsPanel } from './components/IncidentsPanel';
import { NearestEvacuation } from './components/NearestEvacuation';
import { QueueBanner } from './components/QueueBanner';
import { RegisterBanner } from './components/RegisterBanner';
import { WeatherCard } from './components/WeatherCard';
import { WeatherDetailsModal } from './components/weather/WeatherDetailsModal';
import { useDashboardBanner } from './useDashboardBanner';

/**
 * Both main dashboards share this page and layout:
 * - /dashboard: Main Dashboard (Figma 413:354) with the weather card.
 * - /dashboard/typhoon: Main Dashboard - After Typhoon (Figma 413:467), with the queue banner instead.
 *   The admin's Activate Relief Goods Banner switch shows the queue banner on /dashboard too.
 * - /dashboard/typhoon-no-registry: the Register Now banner (Figma 1907:22111).
 * Overlays under each dashboard's path:
 * - …/demographics?view=…: the demographics panel opens on the clicked card's tab.
 * - …/barangay-map: the barangay map opens enlarged as a modal (no backdrop blur).
 * - /dashboard/during-typhoon: the weather details panel (normal dashboard only).
 */
export function DashboardPage() {
  const navigate = useNavigate();
  const { base, banner } = useDashboardBanner(ROUTES);
  const queue = useQueueStatus();
  const duringTyphoon = useMatch(ROUTES.dashboardDuringTyphoon) !== null;
  const barangayMapOpen = useMatch(dashboardOverlayPath(base, 'barangay-map')) !== null;
  const demographicsOpen = useMatch(dashboardOverlayPath(base, 'demographics')) !== null;
  const exitToDashboard = useCallback(() => navigate(base), [navigate, base]);

  return (
    <>
      <PageHeader
        title="DASHBOARD"
        subtitle="Weather, incidents, hotlines and evacuation at a glance for Barangay 1, Bacacay."
      />
      <div className="isolate flex flex-col gap-section page-canvas">
        <DemographicCards base={base} />
        {banner === 'register' && <RegisterBanner />}
        {banner === 'queue' && <QueueBanner status={queue.status} loading={queue.loading} />}
        {banner === 'weather' && <WeatherCard />}
        <div className="grid grid-cols-[400fr_290fr_504fr] grid-rows-[auto_auto] gap-card-gap">
          <HotlinesPanel />
          <IncidentsPanel />
          <BarangayMap base={base} className="row-span-2" />
          <div className="col-span-2">
            <NearestEvacuation />
          </div>
        </div>
      </div>
      {duringTyphoon && <WeatherDetailsModal onExit={exitToDashboard} />}
      {barangayMapOpen && <BarangayMapModal onExit={exitToDashboard} />}
      {demographicsOpen && <DemographicsModal onExit={exitToDashboard} />}
    </>
  );
}
