import { Navigate, type RouteObject } from 'react-router';
import { MAYOR_ROUTES } from '../../routes';
import { AccountSettingsPage } from '../account/AccountSettingsPage';
import { EditProfilePage } from '../account/EditProfilePage';
import { MayorLayout } from './MayorLayout';
import { MayorDashboardPage } from './MayorDashboardPage';
import { MayorIncidentReportPage } from './incident-report/MayorIncidentReportPage';
import { MayorInventoryLayout } from './inventory/MayorInventoryLayout';
import { MayorInventoryDashboardPage } from './inventory/MayorInventoryDashboardPage';
import { MayorInventoryItemsPage } from './inventory/MayorInventoryItemsPage';
import { MayorInventoryBundlesPage } from './inventory/MayorInventoryBundlesPage';
import { MayorInventoryLogPage } from './inventory/MayorInventoryLogPage';

/**
 * The Mayor's Command Center, under /mayor with its own layout (separate from the public and admin views).
 * Every page the Mayor top bar opens (Home, Incident Report, Inventory) has its own copy in this folder,
 * so clicking around never leaves /mayor or swaps in the admin top bar.
 */
export const mayorRoutes: RouteObject = {
  path: MAYOR_ROUTES.root,
  element: <MayorLayout />,
  children: [
    { index: true, element: <Navigate to={MAYOR_ROUTES.dashboard} replace /> },
    { path: MAYOR_ROUTES.dashboard, element: <MayorDashboardPage /> },
    { path: MAYOR_ROUTES.incidentReport, element: <MayorIncidentReportPage /> },
    { path: `${MAYOR_ROUTES.incidentReport}/*`, element: <Navigate to={MAYOR_ROUTES.incidentReport} replace /> },
    {
      path: MAYOR_ROUTES.inventory,
      element: <MayorInventoryLayout />,
      children: [
        { index: true, element: <Navigate to={MAYOR_ROUTES.inventoryDashboard} replace /> },
        { path: MAYOR_ROUTES.inventoryDashboard, element: <MayorInventoryDashboardPage /> },
        { path: MAYOR_ROUTES.inventoryItems, element: <MayorInventoryItemsPage /> },
        { path: MAYOR_ROUTES.inventoryBundles, element: <MayorInventoryBundlesPage /> },
        { path: MAYOR_ROUTES.inventoryLog, element: <MayorInventoryLogPage /> },
        { path: '*', element: <Navigate to={MAYOR_ROUTES.inventoryDashboard} replace /> },
      ],
    },
    // Profile menu pages (the circular icon in the Mayor top bar).
    { path: MAYOR_ROUTES.editProfile, element: <EditProfilePage /> },
    { path: MAYOR_ROUTES.accountSettings, element: <AccountSettingsPage /> },
    { path: '*', element: <Navigate to={MAYOR_ROUTES.dashboard} replace /> },
  ],
};
