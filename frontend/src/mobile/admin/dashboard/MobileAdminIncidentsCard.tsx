import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../../../components/Card';
import type { IncidentResponseDto } from '../../../features/incident-report/types';
import { ADMIN_ROUTES } from '../../../routes';
import { getTriageQueue, subscribeToIncidentChanges } from '../../../services/api';
import {
  MobileAdminIncidentItem,
  type MobileAdminIncidentSummary,
  type MobileIncidentMode,
} from './MobileAdminIncidentItem';

function formatTimeAgo(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMins = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

function mapDtoToMobileAdminItem(dto: IncidentResponseDto): MobileAdminIncidentSummary {
  return {
    id: String(dto.id),
    ticketId: dto.referenceNumber,
    type: dto.category.toLowerCase(),
    reporter: dto.reporterName || 'Unknown Reporter',
    location: dto.locationText || `GPS (${dto.latitude.toFixed(4)}, ${dto.longitude.toFixed(4)})`,
    preview: dto.description,
    timeAgo: formatTimeAgo(dto.reportedAt),
    contact: dto.reporterContact || 'No contact provided',
    details: dto.description,
  };
}

/**
 * Live incidents on the mobile admin dashboard from /api/incidents/triage.
 * Tapping a report opens it; the others shrink to coloured bars. Tap it again to close.
 */
export function MobileAdminIncidentsCard() {
  const [incidents, setIncidents] = useState<MobileAdminIncidentSummary[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const modeOf = (id: string): MobileIncidentMode => (openId === null ? 'default' : id === openId ? 'expanded' : 'collapsed');

  const loadTriage = useCallback(async () => {
    try {
      const data = await getTriageQueue();
      setTotalCount(data.length);
      setIncidents(data.slice(0, 3).map(mapDtoToMobileAdminItem));
    } catch {
      // Leave empty if unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTriage();
    }, 0);
    const unsubscribe = subscribeToIncidentChanges(() => {
      void loadTriage();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [loadTriage]);

  return (
    <Card
      title="Incidents"
      variant="mobile"
      action={
        <Link to={ADMIN_ROUTES.incidentReport} className="text-xs font-bold text-primary hover:underline">
          View All{totalCount > 0 ? ` (${totalCount})` : ''}
        </Link>
      }
      bodyClassName="px-6.5 pt-5.75 pb-6"
    >
      {loading ? (
        <p className="text-sm font-semibold text-placeholder">Loading triage queue...</p>
      ) : incidents.length === 0 ? (
        <p className="text-sm font-semibold text-placeholder">No incident reports in the triage queue yet.</p>
      ) : (
        <ul className={`flex flex-col ${openId === null ? 'gap-3' : 'gap-2.5'}`}>
          {incidents.map((incident) => (
            <li key={incident.id}>
              <MobileAdminIncidentItem
                incident={incident}
                mode={modeOf(incident.id)}
                onToggle={() => setOpenId((current) => (current === incident.id ? null : incident.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
