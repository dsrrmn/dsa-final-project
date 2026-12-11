import type { HotlineEntry } from '../types/dashboard';

export interface HotlineMatch {
  hotline: HotlineEntry;
  /** Category the hotline belongs to, e.g. "Police". */
  agencyLabel: string;
}

