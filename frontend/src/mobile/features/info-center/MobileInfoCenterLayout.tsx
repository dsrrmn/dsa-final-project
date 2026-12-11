import { Outlet } from 'react-router';
import { MobileInfoTabs } from './components/MobileInfoTabs';

/** Every mobile Information Center screen: the topic tabs, then the current view. */
export function MobileInfoCenterLayout() {
  return (
    <div className="info-center-text flex flex-1 flex-col">
      <MobileInfoTabs />
      <Outlet />
    </div>
  );
}
