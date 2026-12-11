import { NAV_ITEMS } from '../../data/navigation';
import { INFO_TABS } from '../../data/informationCenter';
import { ROUTES, infoGuidePath } from '../../routes';

/** A sub item under a dropdown row (Figma Nav Item, Type=Sub). */
export interface MobileNavSubItem {
  label: string;
  to: string;
  /** Paths that highlight this item. Static paths win over paths with :params. */
  match: readonly string[];
}

/** A top-level row of the mobile menu (Figma Nav Item, Type=Link or Dropdown). */
export interface MobileNavEntry {
  label: string;
  to: string;
  /** The existing sidebar icon from src/assets/sidebar, unchanged. */
  icon: string;
  /** Display size of the icon inside its 26px slot, from the Figma Sidebar Icon components. */
  iconClass: string;
  /** Present on dropdown rows (Incident Report, Information Center). */
  children?: readonly MobileNavSubItem[];
}

/** Icon display sizes in the mobile menu (Figma Sidebar Icon/* 1710:15048-15059). */
const ICON_CLASS: Record<string, string> = {
  [ROUTES.dashboard]: 'h-6.25 w-6.5 object-contain',
  [ROUTES.evacuation]: 'h-[19.5px] w-5',
  [ROUTES.records]: 'h-5 w-4.75',
  [ROUTES.incidentReport]: 'size-5.25',
  [ROUTES.infoCenter]: 'size-6',
};

const INCIDENT_REPORT_ITEMS: readonly MobileNavSubItem[] = [
  { label: 'New Report', to: `${ROUTES.incidentReport}/1`, match: [ROUTES.incidentReport, `${ROUTES.incidentReport}/:step`] },
  { label: 'Track Status', to: ROUTES.trackStatus, match: [ROUTES.trackStatus] },
];

/** Information Center sub items reuse the desktop tab labels (Home, Typhoon, ... Fire). */
export const INFO_CENTER_ITEMS: readonly MobileNavSubItem[] = INFO_TABS.map((tab) =>
  tab.key === 'home'
    ? { label: tab.label, to: ROUTES.infoCenter, match: [ROUTES.infoCenter, `${ROUTES.infoCenter}/first-aid/:aid`] }
    : { label: tab.label, to: infoGuidePath(tab.key), match: [infoGuidePath(tab.key)] },
);

const CHILDREN: Record<string, readonly MobileNavSubItem[]> = {
  [ROUTES.incidentReport]: INCIDENT_REPORT_ITEMS,
  [ROUTES.infoCenter]: INFO_CENTER_ITEMS,
};

/** Mobile menu rows in Figma order (Sidebar Navigation 1710:15312), built from the desktop nav data. */
export const MOBILE_NAV: readonly MobileNavEntry[] = NAV_ITEMS.map((item) => ({
  label: item.label,
  to: item.to,
  icon: item.icon,
  iconClass: ICON_CLASS[item.to] ?? 'size-6',
  children: CHILDREN[item.to],
}));
