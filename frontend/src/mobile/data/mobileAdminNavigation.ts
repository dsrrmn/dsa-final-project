import { ADMIN_NAV_ITEMS } from '../../data/admin/navigation';
import { ADMIN_ROUTES } from '../../routes';
import { INFO_CENTER_ITEMS, MOBILE_NAV, type MobileNavEntry, type MobileNavSubItem } from './mobileNavigation';

const admin = (path: string) => `${ADMIN_ROUTES.root}${path}`;

/** Information Center sub items, the same as the public menu but under /admin. */
const ADMIN_INFO_CENTER_ITEMS: readonly MobileNavSubItem[] = INFO_CENTER_ITEMS.map((item) => ({
  label: item.label,
  to: admin(item.to),
  match: item.match.map(admin),
}));

/** Inventory sub items in Figma order (Menu Overlay – Admin 1733:20505): Dashboard, Bundles, Items, Logs. */
const INVENTORY_ITEMS: readonly MobileNavSubItem[] = [
  { label: 'Dashboard', to: ADMIN_ROUTES.inventoryDashboard, match: [ADMIN_ROUTES.inventory, ADMIN_ROUTES.inventoryDashboard] },
  { label: 'Bundles', to: ADMIN_ROUTES.inventoryBundles, match: [ADMIN_ROUTES.inventoryBundles] },
  { label: 'Items', to: ADMIN_ROUTES.inventoryItems, match: [ADMIN_ROUTES.inventoryItems] },
  { label: 'Logs', to: ADMIN_ROUTES.inventoryLog, match: [ADMIN_ROUTES.inventoryLog] },
];

const CHILDREN: Record<string, readonly MobileNavSubItem[]> = {
  [ADMIN_ROUTES.infoCenter]: ADMIN_INFO_CENTER_ITEMS,
  [ADMIN_ROUTES.inventory]: INVENTORY_ITEMS,
};

/** The public rows' icon sizes, matched by label; Inventory uses the default. */
const ICON_CLASS = new Map(MOBILE_NAV.map((entry) => [entry.label, entry.iconClass]));

/**
 * Admin mobile menu (Figma Menu Overlay – Admin 1733:21155): the public rows plus Inventory,
 * with the same icons as the desktop admin sidebar. Incident Report is a plain link because the
 * admin view has one Incident Report page (no New Report or Track Status), like desktop.
 */
export const MOBILE_ADMIN_NAV: readonly MobileNavEntry[] = ADMIN_NAV_ITEMS.map((item) => ({
  label: item.label,
  to: item.to,
  icon: item.icon,
  iconClass: ICON_CLASS.get(item.label) ?? 'size-6 object-contain',
  children: CHILDREN[item.to],
}));
