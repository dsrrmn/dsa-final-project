import { matchPath } from 'react-router';
import type { MobileNavEntry, MobileNavSubItem } from './mobileNavigation';

/** A top-level row is active on its own path and every path below it. */
export function isEntryActive(entry: MobileNavEntry, pathname: string) {
  return matchPath({ path: entry.to, end: false }, pathname) !== null;
}

const matches = (pattern: string, pathname: string) => matchPath({ path: pattern, end: true }, pathname) !== null;

/**
 * The sub item for the current path. Static paths are checked first, so
 * /incident-report/track-status picks Track Status, not New Report's /incident-report/:step.
 */
export function findActiveSubItem(items: readonly MobileNavSubItem[], pathname: string) {
  const isStatic = (pattern: string) => !pattern.includes(':');
  return (
    items.find((item) => item.match.some((p) => isStatic(p) && matches(p, pathname))) ??
    items.find((item) => item.match.some((p) => !isStatic(p) && matches(p, pathname)))
  );
}
