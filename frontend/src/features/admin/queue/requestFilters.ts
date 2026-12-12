import type { ClaimStatus, HouseholdRequest } from '../../../data/admin/queue';
import type { DateRange } from './components/DateRangeCalendar';

/** Household Request History tabs, shared by the desktop table and the mobile list. */
export type RequestTab = 'all' | ClaimStatus;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Year, month (0-11) and day of a yyyy-mm-dd key. */
export function dateParts(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m: m - 1, d };
}

/** "08:15AM" from 08:15. */
export function clockLabel(time: string) {
  const [h, min] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}${h < 12 ? 'AM' : 'PM'}`;
}

/** "Dec 9, 2026", "Dec 9 – 12, 2026" or "Dec 30, 2026 – Jan 2, 2027". */
export function rangeLabel({ start, end }: DateRange) {
  if (!start) return 'Select Date Range';
  const a = dateParts(start);
  if (!end || end === start) return `${MONTHS[a.m]} ${a.d}, ${a.y}`;
  const b = dateParts(end);
  if (a.y !== b.y) return `${MONTHS[a.m]} ${a.d}, ${a.y} – ${MONTHS[b.m]} ${b.d}, ${b.y}`;
  if (a.m !== b.m) return `${MONTHS[a.m]} ${a.d} – ${MONTHS[b.m]} ${b.d}, ${a.y}`;
  return `${MONTHS[a.m]} ${a.d} – ${b.d}, ${a.y}`;
}

/** Whether a row passes the tab, the search (reference, name or queue no.) and the date range. */
export function matchesRequest(request: HouseholdRequest, tab: RequestTab, query: string, range: DateRange) {
  if (tab !== 'all' && request.status !== tab) return false;
  const q = query.trim().toLowerCase();
  if (q && ![request.referenceNo, request.representative, request.queueNo].some((v) => v.toLowerCase().includes(q))) return false;
  const day = request.submittedAt.slice(0, 10);
  const end = range.end ?? range.start;
  if (range.start && end && (day < range.start || day > end)) return false;
  return true;
}
