import { useEffect, useState } from 'react';
import { DISASTER_HOTLINE_SOURCE } from '../../data/dashboard';
import { HOTLINES, isHotlineAgency } from '../../data/hotlines';
import type { HotlineAgency } from '../../routes';
import { fetchHotlines, type HotlineDto } from '../../services/drrmApi';
import type { Hotline, HotlineCategory, HotlineEntry } from '../../types/dashboard';

/** Logos by hotline id, taken from the existing static list. */
const LOGO_BY_ID = new Map(
  Object.values(HOTLINES)
    .flat()
    .map((hotline) => [hotline.id, hotline.logo]),
);

/** Turns what the Java backend sends into the card data the pages already use. */
export function toHotlineEntry(dto: HotlineDto): HotlineEntry {
  return { id: dto.id, name: dto.name, number: dto.number, logo: LOGO_BY_ID.get(dto.id) };
}

/** The hotlines of one tab, loaded from the Java backend with static HOTLINES fallback. */
export function useHotlines(agency: string | undefined): HotlineEntry[] {
  const [loaded, setLoaded] = useState<{ agency: HotlineAgency; entries: HotlineEntry[] } | null>(null);

  useEffect(() => {
    if (!isHotlineAgency(agency)) return;
    let cancelled = false;
    fetchHotlines(agency)
      .then((rows) => {
        if (!cancelled && rows.length > 0) {
          setLoaded({ agency, entries: rows.map(toHotlineEntry) });
        }
      })
      .catch(() => {
        // Keep the static HOTLINES fallback when the backend is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [agency]);

  if (!isHotlineAgency(agency)) return [];
  if (loaded?.agency === agency) return loaded.entries;
  return [...HOTLINES[agency]];
}

/** One Emergency Hotlines tab as dashboard rows ({ name, phone }), from the same API/fallback as the Hotlines page. */
export function useHotlineRows(agency: HotlineAgency): Hotline[] {
  return useHotlines(agency).map(({ id, name, number }) => ({ id, name, phone: number }));
}

/** The Emergency Hotlines entry shown under a dashboard disaster tab; undefined while loading. */
export function useDisasterHotline(category: HotlineCategory): Hotline | undefined {
  const { agency, id } = DISASTER_HOTLINE_SOURCE[category];
  const rows = useHotlineRows(agency);
  return rows.find((row) => row.id === id) ?? rows[0];
}
