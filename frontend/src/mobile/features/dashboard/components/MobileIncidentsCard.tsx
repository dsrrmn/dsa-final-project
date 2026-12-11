import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../../../../components/Card';
import { ROUTES } from '../../../../routes';
import { getIncidentSummary, subscribeToIncidentChanges } from '../../../../services/api';
import type { IncidentSummary } from '../../../../types/dashboard';
import { MOBILE_LIST_ITEM } from './listItemStyles';

const DEFAULT_SUMMARIES: readonly IncidentSummary[] = [
  { id: 'FIRE', label: 'Fire Report', count: 0 },
  { id: 'CRIME', label: 'Crime Report', count: 0 },
  { id: 'MEDICAL', label: 'Medical Report', count: 0 },
  { id: 'RESCUE', label: 'Rescue Report', count: 0 },
  { id: 'UTILITY', label: 'Utility Report', count: 0 },
  { id: 'OTHER', label: 'Other Report', count: 0 },
];

/** Incidents card (Figma Card / Incidents 1710:14904): live incident type counts linked to Track Status. */
export function MobileIncidentsCard() {
  const [summaries, setSummaries] = useState<readonly IncidentSummary[]>(DEFAULT_SUMMARIES);

  const loadSummary = useCallback(async () => {
    try {
      const data = await getIncidentSummary();
      setSummaries([
        { id: 'FIRE', label: 'Fire Report', count: data.byCategory.FIRE ?? 0 },
        { id: 'CRIME', label: 'Crime Report', count: data.byCategory.CRIME ?? 0 },
        { id: 'MEDICAL', label: 'Medical Report', count: data.byCategory.MEDICAL ?? 0 },
        { id: 'RESCUE', label: 'Rescue Report', count: data.byCategory.RESCUE ?? 0 },
        { id: 'UTILITY', label: 'Utility Report', count: data.byCategory.UTILITY ?? 0 },
        { id: 'OTHER', label: 'Other Report', count: data.byCategory.OTHER ?? 0 },
      ]);
    } catch {
      // Keep zero defaults if backend is offline
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSummary();
    }, 0);
    const unsubscribe = subscribeToIncidentChanges(() => {
      void loadSummary();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [loadSummary]);

  return (
    <Card
      title="Incidents"
      variant="mobile"
      action={
        <Link to={ROUTES.trackStatus} className="text-xs font-bold text-primary hover:underline">
          Track Status
        </Link>
      }
      bodyClassName="p-4"
    >
      <ul className="flex flex-col gap-2">
        {summaries.map((incident) => (
          <li key={incident.id}>
            <Link
              to={`${ROUTES.trackStatus}?category=${incident.id}`}
              className={`flex min-h-14 items-center justify-between px-4 text-base font-bold text-ink ${MOBILE_LIST_ITEM}`}
            >
              <span>{incident.label}</span>
              <span className="tabular-nums">{incident.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
