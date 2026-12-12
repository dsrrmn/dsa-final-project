import { Outlet } from 'react-router';
import { MobileFactsCarousel } from './components/MobileFactsCarousel';
import { MobileFirstAidCard } from './components/MobileFirstAidCard';
import { MobileGoBagCard } from './components/MobileGoBagCard';
import { MobileInfoHotlinesCard } from './components/MobileInfoHotlinesCard';
import { MobileNewsCarousel } from './components/MobileNewsCarousel';

/**
 * Information Center home on mobile (Figma 1661:14660). The Outlet shows a first-aid popup
 * on top, so the page stays underneath, like desktop.
 */
export function MobileInfoCenterHome() {
  return (
    <>
      <div className="flex flex-col px-4 pt-4 pb-14">
        <MobileNewsCarousel />
        <div className="mt-4">
          <MobileFactsCarousel />
        </div>
        <div className="mt-4">
          <MobileFirstAidCard />
        </div>
        <div className="mt-4">
          <MobileGoBagCard />
        </div>
        <div className="mt-4">
          <MobileInfoHotlinesCard />
        </div>
      </div>
      <Outlet />
    </>
  );
}
