import { Outlet } from 'react-router';
import { AwarenessCarousel } from './components/AwarenessCarousel';
import { FirstAidPanel } from './components/FirstAidPanel';
import { GoBagChecklist } from './components/GoBagChecklist';
import { InfoHotlinesCard } from './components/InfoHotlinesCard';
import { WeatherUpdateCarousel } from './components/WeatherUpdateCarousel';

/**
 * Information Center - Dashboard (Figma 776:4097, flow screen 23).
 * The Outlet renders first-aid panels on top, so the dashboard stays mounted underneath.
 */
export function InfoCenterDashboard() {
  return (
    <>
      <div className="flex gap-section page-canvas">
        <div className="flex shrink-0 grow-690 basis-info-main flex-col">
          <WeatherUpdateCarousel />
          <AwarenessCarousel className="mt-section" />
          <GoBagChecklist className="mt-section" />
        </div>
        <div className="flex shrink-0 grow-502 basis-info-side flex-col">
          <FirstAidPanel />
          <InfoHotlinesCard className="mt-section" />
        </div>
      </div>
      <Outlet />
    </>
  );
}
