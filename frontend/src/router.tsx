import { Navigate, createBrowserRouter } from 'react-router';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { EvacuationPage } from './features/evacuation/EvacuationPage';
import { RecordsPage } from './features/records/RecordsPage';
import { IncidentReportLayout } from './features/incident-report/IncidentReportLayout';
import { ReportStepRoute } from './features/incident-report/ReportStepRoute';
import { TrackStatusPage } from './features/incident-report/TrackStatusPage';
import { HotlinesPage } from './features/hotlines/HotlinesPage';
import { InfoCenterLayout } from './features/info-center/InfoCenterLayout';
import { InfoCenterDashboard } from './features/info-center/InfoCenterDashboard';
import { InfoGuideRoute } from './features/info-center/InfoGuideRoute';
import { FirstAidRoute } from './features/info-center/FirstAidRoute';
import { QueuePage } from './features/queue/QueuePage';
import { adminRoutes } from './features/admin/adminRoutes';
import { mayorRoutes } from './features/mayor/mayorRoutes';
import { AuthPage } from './features/auth/AuthPage';
import { RequireSession } from './features/auth/RequireSession';
import { AccountSettingsPage } from './features/account/AccountSettingsPage';
import { EditProfilePage } from './features/account/EditProfilePage';
import { ROUTES, hotlinesPath } from './routes';

/** The Information Center's index route draws no panel over the dashboard (an element keeps React Router from warning). */
const NO_PANEL = <></>;

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },
      // One route for every dashboard view so the page and its widgets stay mounted.
      { path: `${ROUTES.dashboard}/*`, element: <DashboardPage /> },
      { path: ROUTES.evacuation, element: <EvacuationPage /> },
      { path: ROUTES.records, element: <RecordsPage /> },
      {
        path: ROUTES.incidentReport,
        element: <IncidentReportLayout />,
        children: [
          { index: true, element: <Navigate to="1" replace /> },
          { path: 'track-status', element: <TrackStatusPage /> },
          { path: ':step', element: <ReportStepRoute /> },
        ],
      },
      { path: ROUTES.hotlines, element: <Navigate to={hotlinesPath('police')} replace /> },
      { path: `${ROUTES.hotlines}/:agency`, element: <HotlinesPage /> },
      {
        path: ROUTES.infoCenter,
        element: <InfoCenterLayout />,
        children: [
          {
            // The dashboard stays rendered under each first-aid panel.
            element: <InfoCenterDashboard />,
            children: [{ index: true, element: NO_PANEL }, { path: 'first-aid/:aid', element: <FirstAidRoute /> }],
          },
          { path: ':topic', element: <InfoGuideRoute /> },
        ],
      },
      { path: ROUTES.queue, element: <QueuePage /> },
      {
        path: ROUTES.editProfile,
        element: (
          <RequireSession>
            <EditProfilePage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.accountSettings,
        element: (
          <RequireSession>
            <AccountSettingsPage />
          </RequireSession>
        ),
      },
      { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
    ],
  },
  // Sign In and Registration: full screen, outside the top-nav layout.
  { path: ROUTES.signIn, element: <AuthPage mode="sign-in" /> },
  { path: ROUTES.register, element: <AuthPage mode="register" /> },
  // Admin view: separate layout and sidebar, every path under /admin.
  adminRoutes,
  // Mayor's Command Center: its own top bar and layout, every path under /mayor.
  mayorRoutes,
]);
