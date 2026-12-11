import { useEffect, useMemo, useState } from 'react';
import { HOTLINE_AGENCIES, HOTLINES } from '../../data/hotlines';
import type { HotlineMatch } from '../../lib/searchHotlines';
import { searchHotlinesApi } from '../../services/drrmApi';
import { toHotlineEntry } from './useHotlines';

function searchLocalHotlines(query: string): HotlineMatch[] {
  const q = query.toLowerCase();
  const matches: HotlineMatch[] = [];
  for (const { key, label } of HOTLINE_AGENCIES) {
    for (const hotline of HOTLINES[key]) {
      if (
        hotline.name.toLowerCase().includes(q) ||
        hotline.number.toLowerCase().includes(q) ||
        label.toLowerCase().includes(q)
      ) {
        matches.push({ hotline, agencyLabel: label });
      }
    }
  }
  return matches;
}

/**
 * Search box state for the Hotlines pages (desktop and mobile).
 * `results` is null while the box is empty (show the normal tab list). The search clears when another tab is chosen.
 * Uses the Java backend when available and falls back to the local HOTLINES list if offline.
 */
export function useHotlineSearch(agency: string | undefined) {
  const [query, setQuery] = useState('');
  const [seenAgency, setSeenAgency] = useState(agency);
  if (agency !== seenAgency) {
    setSeenAgency(agency);
    setQuery('');
  }

  const trimmed = query.trim();
  const [remote, setRemote] = useState<{ query: string; matches: HotlineMatch[] } | null>(null);

  useEffect(() => {
    if (trimmed === '') return;
    let cancelled = false;
    searchHotlinesApi(trimmed)
      .then((rows) => {
        if (cancelled) return;
        setRemote({
          query: trimmed,
          matches: rows.map((dto) => ({
            hotline: toHotlineEntry(dto),
            agencyLabel: HOTLINE_AGENCIES.find((item) => item.key === dto.agency)?.label ?? dto.agency,
          })),
        });
      })
      .catch(() => {
        // Fall back to local search when the backend is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [trimmed]);

  const results: HotlineMatch[] | null = useMemo(() => {
    if (trimmed === '') return null;
    if (remote?.query === trimmed) return remote.matches;
    return searchLocalHotlines(trimmed);
  }, [trimmed, remote]);

  return { query, setQuery, results };
}
