import { Outlet } from 'react-router';
import { IncidentReportProvider } from '../../../features/incident-report/IncidentReportLayout';
import { MobileReportTabs } from './components/MobileReportTabs';

/** Shared frame for the mobile report form and Track Status: tabs bar (the page header comes from MobileLayout), then the current view (Figma Component 105). */
export function MobileIncidentReportLayout() {
  return (
    <IncidentReportProvider>
      <div className="flex flex-1 flex-col">
        <MobileReportTabs />
        <div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-6">
          <Outlet />
        </div>
      </div>
    </IncidentReportProvider>
  );
}
