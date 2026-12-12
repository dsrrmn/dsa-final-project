import { useState } from 'react';
import { Link } from 'react-router';
import { adminReportPath } from '../../../../routes';
import { updateIncidentStatus } from '../../../../services/api';
import { IncidentChip } from './IncidentChip';
import { INCIDENT_TYPE } from './incidentColors';

/** default: one-line preview. expanded: contact, full details, View Report link, and quick status action. collapsed: thin colored bar. */
export type IncidentCardMode = 'default' | 'expanded' | 'collapsed';

export interface AdminIncidentItem {
  id: string;
  referenceNumber: string;
  type: string;
  status: string;
  priority: string;
  reporter: string;
  location: string;
  preview: string;
  timeAgo: string;
  contact: string;
  details: string;
}

interface AdminIncidentCardProps {
  incident: AdminIncidentItem;
  mode: IncidentCardMode;
  onToggle: () => void;
  onHover: () => void;
  onUpdated?: () => void;
}

const TRIAGE_STATUSES = ['PENDING', 'VERIFIED', 'DISPATCHED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'] as const;

/** One reported incident in the Admin Triage Queue panel. */
export function AdminIncidentCard({ incident, mode, onToggle, onHover, onUpdated }: AdminIncidentCardProps) {
  const type = INCIDENT_TYPE[incident.type.toLowerCase()] ?? INCIDENT_TYPE.other;
  const [status, setStatus] = useState(incident.status);
  const [saving, setSaving] = useState(false);

  if (mode === 'collapsed') {
    return (
      <button
        type="button"
        onClick={onToggle}
        onMouseEnter={onHover}
        aria-label={`${type.label} report from ${incident.reporter}`}
        aria-expanded={false}
        className={`block h-8.5 w-full cursor-pointer rounded-tile border border-black/4 shadow-chip-sm ${type.bg}`}
      />
    );
  }

  const expanded = mode === 'expanded';

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={onToggle}
        onMouseEnter={onHover}
        aria-expanded={false}
        className="flex h-29.75 w-full cursor-pointer flex-col rounded-tile border border-black/4 bg-surface pt-4.25 pr-5 pl-5 text-left text-ink shadow-chip-sm"
      >
        <span className="flex w-full items-center justify-between">
          <IncidentChip type={incident.type} />
          <span className="text-subtitle leading-4.5">{incident.timeAgo}</span>
        </span>
        <span className="mt-1.25 flex w-full min-w-0 flex-col pl-1.75">
          <span className="text-body leading-4.5 font-bold">{incident.reporter}</span>
          <span className="text-subtitle leading-4.5 font-medium">{incident.location}</span>
          <span className="mt-1.25 truncate text-subtitle leading-4.5 font-medium">{incident.preview}</span>
        </span>
      </button>
    );
  }

  const handleSaveStatus = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateIncidentStatus(incident.referenceNumber, { status });
      onUpdated?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onMouseEnter={onHover}
      className="relative flex h-74.75 w-full flex-col rounded-tile border border-black/4 bg-surface pt-4.25 pr-5 pb-3 pl-5 text-left text-ink shadow-chip-sm"
    >
      <button type="button" onClick={onToggle} aria-expanded={true} className="flex w-full cursor-pointer items-center justify-between text-left">
        <IncidentChip type={incident.type} />
        <span className="text-caption font-bold text-primary">{incident.referenceNumber} • {incident.priority}</span>
        <span className="text-subtitle leading-4.5">{incident.timeAgo}</span>
      </button>
      <div className="mt-1.25 flex min-h-0 w-full min-w-0 flex-1 flex-col pl-1.75">
        <span className="text-body leading-4.5 font-bold">{incident.reporter}</span>
        <span className="text-subtitle leading-4.5 font-medium">{incident.location}</span>
        <span className="text-subtitle leading-4.5 font-medium">{incident.contact}</span>
        <span className="mx-1.5 mt-1 h-px bg-ink/50" />
        <span className="mt-2.5 text-body leading-4.5 font-bold">Details From Reporter</span>
        <span className="mt-1 line-clamp-4 flex-1 text-subtitle leading-4.5 font-medium whitespace-pre-line">{incident.details}</span>
        <div className="mt-2 flex items-center gap-2 border-t border-ink/15 pt-2">
          <select
            aria-label={`Status for ${incident.referenceNumber}`}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-7 min-w-0 flex-1 rounded-card border border-outline bg-white px-2 text-caption font-bold text-navy"
          >
            {TRIAGE_STATUSES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void handleSaveStatus()}
            disabled={saving}
            className="h-7 cursor-pointer rounded-card bg-primary px-3 text-caption font-bold text-white hover:brightness-110 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          <Link
            to={adminReportPath(incident.referenceNumber)}
            className="flex h-7 w-24 shrink-0 items-center justify-center rounded-tile bg-ink text-caption font-bold text-white shadow-chip-sm hover:bg-navy"
          >
            View Report
          </Link>
        </div>
      </div>
    </div>
  );
}
