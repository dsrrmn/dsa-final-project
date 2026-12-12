import { Outlet } from 'react-router';
import { AwarenessCarousel } from './components/AwarenessCarousel';
import { FirstAidPanel } from './components/FirstAidPanel';
import { GoBagChecklist } from './components/GoBagChecklist';
import { InfoHotlinesCard } from './components/InfoHotlinesCard';
import { WeatherUpdateCarousel } from './components/WeatherUpdateCarousel';

/**
 * Information Center - Dashboard (Figma 776:4097, flow screen 23).
 * Two rows on one grid, so each row's cards start and end on the same lines:
 * the two carousels beside First Aid Procedures, then the Go-Bag Checklist beside Emergency Hotlines.
 * The Outlet renders first-aid panels on top, so the dashboard stays mounted underneath.
 */
export function InfoCenterDashboard() {
  return (
    <>
      <div className="grid grid-cols-[minmax(var(--spacing-info-main),690fr)_minmax(var(--spacing-info-side),502fr)] gap-x-section gap-y-12 page-canvas">
        <div className="flex flex-col gap-9.75">
          <WeatherUpdateCarousel />
          <AwarenessCarousel />
        </div>
        <FirstAidPanel />
        <GoBagChecklist />
        <InfoHotlinesCard />
      </div>
      <Outlet />
    </>
  );
}
