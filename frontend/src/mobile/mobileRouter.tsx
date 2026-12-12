import { Navigate, createBrowserRouter } from 'react-router';
import { ADMIN_ROUTES, ROUTES, hotlinesPath } from '../routes';
import { MobileLayout } from './layouts/MobileLayout';
import { MobileDashboardPage } from './features/dashboard/MobileDashboardPage';
import { MobileEvacuationPage } from './features/evacuation/MobileEvacuationPage';
import { MobileHotlinesPage } from './features/hotlines/MobileHotlinesPage';
import { MobileIncidentReportLayout } from './features/incident-report/MobileIncidentReportLayout';
import { MobileReportStepRoute } from './features/incident-report/MobileReportStepRoute';
import { MobileTrackStatusPage } from './features/incident-report/track/MobileTrackStatusPage';
import { MobileRecordsPage } from './features/records/MobileRecordsPage';
import { MobileQueuePage } from './features/queue/MobileQueuePage';
import { MobileFirstAidRoute } from './features/info-center/MobileFirstAidRoute';
import { MobileInfoCenterHome } from './features/info-center/MobileInfoCenterHome';
import { MobileInfoCenterLayout } from './features/info-center/MobileInfoCenterLayout';
import { MobileDisasterGuideRoute } from './features/info-center/MobileDisasterGuidePage';
import { RequireSession } from '../features/auth/RequireSession';
import { AccountEditorPage } from '../features/admin/accounts/AccountEditorPage';
import { EditProfilePage } from '../features/account/EditProfilePage';
import { AccountSettingsPage } from '../features/account/AccountSettingsPage';
import { MOBILE_ADMIN_NAV } from './data/mobileAdminNavigation';
import { MobileAdminDashboardPage } from './admin/dashboard/MobileAdminDashboardPage';
import { MobileAdminEvacuationPage } from './admin/evacuation/MobileAdminEvacuationPage';
import { MobileAdminIncidentReportPage } from './admin/incident-report/MobileAdminIncidentReportPage';
import { MobileAdminQueuePage } from './admin/queue/MobileAdminQueuePage';
import { MobileInventoryLayout } from './admin/inventory/MobileInventoryLayout';
import { MobileInventoryDashboardPage } from './admin/inventory/MobileInventoryDashboardPage';
import { MobileInventoryItemsPage } from './admin/inventory/MobileInventoryItemsPage';
import { MobileInventoryBundlesPage } from './admin/inventory/MobileInventoryBundlesPage';
import { MobileInventoryLogPage } from './admin/inventory/MobileInventoryLogPage';

/** The Information Center's index route draws no panel over the dashboard (an element keeps React Router from warning). */
const NO_PANEL = <></>;

/**
 * Mobile routes use the same paths as the desktop view, so a link or a resize keeps the page.
 * Screens without a mobile Figma frame yet show a placeholder.
 */
export function createMobileRouter() {
  return createBrowserRouter([
    {
      // Admin screens: the public mobile shell with the admin menu. Shared pages read the /admin base.
      path: ADMIN_ROUTES.root,
      element: <MobileLayout nav={MOBILE_ADMIN_NAV} routeBase={ADMIN_ROUTES.root} />,
      children: [
        { index: true, element: <Navigate to={ADMIN_ROUTES.dashboard} replace /> },
        { path: `${ADMIN_ROUTES.dashboard}/*`, element: <MobileAdminDashboardPage /> },
        { path: ADMIN_ROUTES.evacuation, element: <MobileAdminEvacuationPage /> },
        { path: ADMIN_ROUTES.records, element: <MobileRecordsPage /> },
        { path: ADMIN_ROUTES.hotlines, element: <Navigate to={`${ADMIN_ROUTES.hotlines}/police`} replace /> },
        { path: `${ADMIN_ROUTES.hotlines}/:agency`, element: <MobileHotlinesPage /> },
        {
          path: ADMIN_ROUTES.infoCenter,
          element: <MobileInfoCenterLayout />,
          children: [
            {
              element: <MobileInfoCenterHome />,
              children: [{ index: true, element: NO_PANEL }, { path: 'first-aid/:aid', element: <MobileFirstAidRoute /> }],
            },
            { path: ':topic', element: <MobileDisasterGuideRoute /> },
          ],
        },
        { path: ADMIN_ROUTES.queue, element: <MobileAdminQueuePage /> },
        { path: ADMIN_ROUTES.incidentReport, element: <MobileAdminIncidentReportPage /> },
        { path: `${ADMIN_ROUTES.incidentReport}/*`, element: <Navigate to={ADMIN_ROUTES.incidentReport} replace /> },
        {
          path: ADMIN_ROUTES.inventory,
          element: <MobileInventoryLayout />,
          children: [
            { index: true, element: <Navigate to={ADMIN_ROUTES.inventoryDashboard} replace /> },
            { path: ADMIN_ROUTES.inventoryDashboard, element: <MobileInventoryDashboardPage /> },
            { path: ADMIN_ROUTES.inventoryItems, element: <MobileInventoryItemsPage /> },
            { path: ADMIN_ROUTES.inventoryBundles, element: <MobileInventoryBundlesPage /> },
            { path: ADMIN_ROUTES.inventoryLog, element: <MobileInventoryLogPage /> },
            { path: '*', element: <Navigate to={ADMIN_ROUTES.inventoryDashboard} replace /> },
          ],
        },
        { path: ADMIN_ROUTES.accounts, element: <RequireSession roles={['ADMIN']}><AccountEditorPage /></RequireSession> },
        { path: ADMIN_ROUTES.editProfile, element: <RequireSession><EditProfilePage /></RequireSession> },
        { path: ADMIN_ROUTES.accountSettings, element: <RequireSession><AccountSettingsPage /></RequireSession> },
        { path: '*', element: <Navigate to={ADMIN_ROUTES.dashboard} replace /> },
      ],
    },
    {
      element: <MobileLayout />,
      children: [
        { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },
        { path: `${ROUTES.dashboard}/*`, element: <MobileDashboardPage /> },
        { path: ROUTES.evacuation, element: <MobileEvacuationPage /> },
        { path: ROUTES.records, element: <MobileRecordsPage /> },
        {
          path: ROUTES.incidentReport,
          element: <MobileIncidentReportLayout />,
          children: [
            { index: true, element: <Navigate to="1" replace /> },
            { path: 'track-status', element: <MobileTrackStatusPage /> },
            { path: ':step', element: <MobileReportStepRoute /> },
          ],
        },
        { path: ROUTES.hotlines, element: <Navigate to={hotlinesPath('police')} replace /> },
        { path: `${ROUTES.hotlines}/:agency`, element: <MobileHotlinesPage /> },
        {
          path: ROUTES.infoCenter,
          element: <MobileInfoCenterLayout />,
          children: [
            {
              // The home page stays rendered under each first-aid popup.
              element: <MobileInfoCenterHome />,
              children: [{ index: true, element: NO_PANEL }, { path: 'first-aid/:aid', element: <MobileFirstAidRoute /> }],
            },
            { path: ':topic', element: <MobileDisasterGuideRoute /> },
          ],
        },
        { path: ROUTES.queue, element: <MobileQueuePage /> },
        { path: ROUTES.editProfile, element: <RequireSession><EditProfilePage /></RequireSession> },
        { path: ROUTES.accountSettings, element: <RequireSession><AccountSettingsPage /></RequireSession> },
        { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
      ],
    },
  ]);
}
