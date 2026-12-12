import { Outlet } from 'react-router';
import { InfoCenterHeader } from './components/InfoCenterHeader';

/** Shared frame for every Information Center screen: the page header, then the current view. */
export function InfoCenterLayout() {
  return (
    <div className="flex min-h-full flex-col">
      <InfoCenterHeader />
      <Outlet />
    </div>
  );
}
