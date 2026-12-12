import fireIcon from '../assets/incident-report/fire.svg';
import crimeIcon from '../assets/incident-report/crime.svg';
import medicalIcon from '../assets/incident-report/medical.svg';
import rescueIcon from '../assets/incident-report/rescue.svg';
import utilityIcon from '../assets/incident-report/utility.svg';
import otherIcon from '../assets/incident-report/other.svg';
import alertCriticalIcon from '../assets/incident-report/alert-critical.svg';
import alertHighIcon from '../assets/incident-report/alert-high.svg';
import alertMediumIcon from '../assets/incident-report/alert-medium.svg';
import alertLowIcon from '../assets/incident-report/alert-low.svg';
import type { IncidentCategory, IncidentPriority, ProgressStage } from '../features/incident-report/types';

/** The three parts of the progress bar (Figma: Incident Report - 01 / 02). */
export const PROGRESS_STAGES: readonly { stage: ProgressStage; title: string; subtitle: string }[] = [
  { stage: 1, title: 'Reporter Information', subtitle: 'Identity  & Contact' },
  { stage: 2, title: 'Incident & Priority', subtitle: 'Category & Urgency' },
  { stage: 3, title: 'Location & Details', subtitle: 'Pin, notes, & media' },
];

export interface CategoryChoice {
  value: IncidentCategory;
  label: string;
  icon: string;
  /** Icon size from Figma. */
  iconClass: string;
}

export const INCIDENT_CATEGORIES: readonly CategoryChoice[] = [
  { value: 'fire', label: 'FIRE', icon: fireIcon, iconClass: 'h-8.75 w-6.75' },
  { value: 'crime', label: 'CRIME', icon: crimeIcon, iconClass: 'size-13.75 -my-2' },
  { value: 'medical', label: 'MEDICAL', icon: medicalIcon, iconClass: 'size-9.5' },
  { value: 'rescue', label: 'RESCUE', icon: rescueIcon, iconClass: 'size-10' },
  { value: 'utility', label: 'UTILITY', icon: utilityIcon, iconClass: 'size-11.25' },
  { value: 'other', label: 'OTHER', icon: otherIcon, iconClass: 'size-9.5' },
];

export interface PriorityChoice {
  value: IncidentPriority;
  label: string;
  description: string;
  icon: string;
}

export const INCIDENT_PRIORITIES: readonly PriorityChoice[] = [
  { value: 'critical', label: 'CRITICAL (Priority 1)', description: 'Life-threathening emergency', icon: alertCriticalIcon },
  { value: 'high', label: 'HIGH (Priority 2)', description: 'Urgent hazard / active risk', icon: alertHighIcon },
  { value: 'medium', label: 'MEDIUM (Priority 3)', description: 'Needs timely attention', icon: alertMediumIcon },
  { value: 'low', label: 'LOW (Priority 4)', description: 'Minor / routine maintenance', icon: alertLowIcon },
];

export const SLA_LABEL = 'SLA: < 15 mins dispatch';

/** Priority banner in the Submitted popup (Figma: Submitted Incident Report - Pop up variants). */
export const SUBMITTED_BANNERS: Record<IncidentPriority, { text: string; icon: string }> = {
  critical: { text: 'CRITICAL (PRIORITY 1) • Immediate Life-Safety Dispatch', icon: alertCriticalIcon },
  high: { text: 'HIGH (PRIORITY 2) • Est. Dispatch < 15 mins', icon: alertHighIcon },
  medium: { text: 'MEDIUM (PRIORITY 3) • Est. Dispatch < 1 hour', icon: alertMediumIcon },
  low: { text: 'LOW (PRIORITY 4) • Scheduled Maintenance Queue', icon: alertLowIcon },
};

/** Static placeholders copied from Figma. Nothing is generated or stored. */
export const SUBMITTED_PLACEHOLDERS = {
  queueingNumber: 'ABC - 000 - 001',
  referenceNumber: '2025-XX-XXXXX',
} as const;
