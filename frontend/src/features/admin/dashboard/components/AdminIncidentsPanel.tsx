import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../../../../components/Card';
import { ADMIN_ROUTES } from '../../../../routes';
import { getTriageQueue, subscribeToIncidentChanges } from '../../../../services/api';
import type { IncidentResponseDto } from '../../../incident-report/types';
import { AdminIncidentCard, type AdminIncidentItem, type IncidentCardMode } from './AdminIncidentCard';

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

function mapDtoToAdminItem(dto: IncidentResponseDto): AdminIncidentItem {
  return {
    id: String(dto.id),
    referenceNumber: dto.referenceNumber,
    type: dto.category.toLowerCase(),
    status: dto.status,
    priority: dto.priority,
    reporter: dto.reporterName || 'Unknown Reporter',
    location: dto.locationText || `GPS (${dto.latitude.toFixed(4)}, ${dto.longitude.toFixed(4)})`,
    preview: dto.description,
    timeAgo: formatTimeAgo(dto.reportedAt),
    contact: dto.reporterContact || 'No contact provided',
    details: dto.description,
  };
}

/**
 * Latest incident reports from the Barangay DRRM Triage Queue (/api/incidents/triage).
 * Hovering a card expands it; clicking pins it open.
 */
export function AdminIncidentsPanel() {
  const [incidents, setIncidents] = useState<AdminIncidentItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const openId = hoveredId ?? pinnedId;

  const loadTriage = useCallback(async () => {
    try {
      const data = await getTriageQueue();
      setTotalCount(data.length);
      setIncidents(data.slice(0, 3).map(mapDtoToAdminItem));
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

  const modeOf = (id: string): IncidentCardMode => {
    if (openId === null) return 'default';
    return id === openId ? 'expanded' : 'collapsed';
  };

  const toggle = (id: string) => {
    const closing = pinnedId === id;
    setPinnedId(closing ? null : id);
    if (closing) setHoveredId(null);
  };

  return (
    <Card
      title="Incidents"
      variant="admin"
      action={
        <Link to={ADMIN_ROUTES.incidentReport} className="text-subtitle font-bold text-primary hover:underline">
          View All{totalCount > 0 ? ` (${totalCount})` : ''}
        </Link>
      }
      className="h-full bg-card"
      bodyClassName="px-7.75 pt-7.25"
    >
      {loading ? (
        <p className="text-subtitle font-semibold text-placeholder">Loading triage queue...</p>
      ) : incidents.length === 0 ? (
        <p className="text-subtitle font-semibold text-placeholder">No incident reports in the triage queue yet.</p>
      ) : (
        <ul
          className={`flex flex-col ${openId === null ? 'gap-3.25' : 'gap-2'}`}
          onMouseLeave={() => setHoveredId(null)}
        >
          {incidents.map((incident) => (
            <li key={incident.id}>
              <AdminIncidentCard
                key={`${incident.id}-${incident.status}`}
                incident={incident}
                mode={modeOf(incident.id)}
                onToggle={() => toggle(incident.id)}
                onHover={() => setHoveredId(incident.id)}
                onUpdated={() => void loadTriage()}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
