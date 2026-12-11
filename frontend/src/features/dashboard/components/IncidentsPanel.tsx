import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Card } from '../../../components/Card';
import { Tile } from '../../../components/Tile';
import { ROUTES } from '../../../routes';
import { getIncidentSummary, subscribeToIncidentChanges } from '../../../services/api';
import type { IncidentSummary } from '../../../types/dashboard';

const DEFAULT_SUMMARIES: readonly IncidentSummary[] = [
  { id: 'FIRE', label: 'Fire Report', count: 0 },
  { id: 'CRIME', label: 'Crime Report', count: 0 },
  { id: 'MEDICAL', label: 'Medical Report', count: 0 },
  { id: 'RESCUE', label: 'Rescue Report', count: 0 },
  { id: 'UTILITY', label: 'Utility Report', count: 0 },
  { id: 'OTHER', label: 'Other Report', count: 0 },
];

export function IncidentsPanel() {
  const navigate = useNavigate();
  const [summaries, setSummaries] = useState<readonly IncidentSummary[]>(DEFAULT_SUMMARIES);
  const [activeReports, setActiveReports] = useState<number | null>(null);

  const loadSummary = useCallback(async () => {
    try {
      const data = await getIncidentSummary();
      setActiveReports(data.activeReports);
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

  const handleSubmitReport = () => {
    void navigate(ROUTES.incidentReport);
  };

  return (
    <Card
      title="Incidents"
      action={
        <Link to={ROUTES.trackStatus} className="type-caption font-medium text-primary hover:underline">
          {activeReports !== null ? `${activeReports} Active • Track` : 'Track Status'}
        </Link>
      }
      className="h-panel"
      bodyClassName="flex flex-col gap-card-gap p-card"
    >
      <ul className="flex flex-col gap-1.5">
        {summaries.map((incident) => (
          <li key={incident.id}>
            <Link to={`${ROUTES.trackStatus}?category=${incident.id}`} className="block rounded-tile focus:outline-2 focus:outline-primary">
              <Tile className="h-9.5 justify-between rounded-tile px-row-x type-row-title font-bold transition hover:brightness-95">
                <span>{incident.label}</span>
                <span className="tabular-nums">{incident.count}</span>
              </Tile>
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={handleSubmitReport}
        className="mt-auto flex h-control cursor-pointer items-center justify-center rounded-tile border border-black/4 bg-navy type-button text-white shadow-inset hover:brightness-125"
      >
        Submit an Incident Report
      </button>
    </Card>
  );
}
