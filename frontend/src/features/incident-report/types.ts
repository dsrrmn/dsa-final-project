/** Shared types for the multi-step incident report. */

export type IncidentCategory = 'fire' | 'crime' | 'medical' | 'rescue' | 'utility' | 'other';

export type IncidentPriority = 'critical' | 'high' | 'medium' | 'low';

/** Route segment for each form step: /incident-report/<StepId>. */
export type ReportStepId = '1' | '2' | '3-1' | '3-2' | '3-3' | '3-4';

/** Position in the three-part progress bar (03.1 to 03.4 all sit under part 3). */
export type ProgressStage = 1 | 2 | 3;

export interface IncidentEvidenceDto {
  attachmentId: string;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  downloadUrl: string;
  uploadedAt: string;
}

export interface IncidentTimelineDto {
  status: string;
  eventType: string;
  note: string;
  actor: string;
  createdAt: string;
}

export interface SuggestedHotlineDto {
  id: string;
  name: string;
  numbers: string;
  appliesTo: string;
}

export interface EmergencyGuidanceDto {
  requiresEmergencyRedirect: boolean;
  emergencyAction: string;
  safewayRedirectPath: string | null;
  advisoryMessage: string | null;
  hotlines: SuggestedHotlineDto[];
}

export interface WeatherLinkDto {
  linked: boolean;
  location: string | null;
  condition: string | null;
  temperatureC: number | null;
  windKph: number | null;
  rainfallMm: number | null;
  observedAt: string | null;
  summary: string | null;
}

export interface IncidentResponseDto {
  id: number;
  referenceNumber: string;
  queueingNumber: string;
  category: string;
  priority: string;
  severityScore: number;
  slaTarget: string;
  status: string;
  active: boolean;
  description: string;
  visibleHazards: string | null;
  estimatedAffectedPeople: number | null;
  hazardTags: string[];
  reporterName: string | null;
  reporterFirstName?: string | null;
  reporterMiddleName?: string | null;
  reporterLastName?: string | null;
  reporterSuffix?: string | null;
  reporterAffiliation: string | null;
  reporterContact: string | null;
  keepConfidential: boolean;
  latitude: number;
  longitude: number;
  gpsAccuracyMeters: number | null;
  purok?: string | null;
  streetLandmark?: string | null;
  locationText: string | null;
  observedAt: string | null;
  authoritiesNotified: boolean;
  authoritiesNotifiedDetail: string | null;
  assignedResponseUnit: string | null;
  assignedOfficerName?: string | null;
  dispatchUpdate: string | null;
  adminNotes: string | null;
  reportedAt: string;
  updatedAt: string;
  evidenceFiles: IncidentEvidenceDto[];
  timeline: IncidentTimelineDto[];
  emergencyGuidance: EmergencyGuidanceDto;
  /** Specific incident under the category (older reports have none). */
  subCategory?: string | null;
  weatherLinked?: boolean;
  weatherSummary?: string | null;
  weatherDetails?: WeatherLinkDto | null;
}

export interface IncidentSummaryDto {
  totalReports: number;
  activeReports: number;
  resolvedReports: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
  byStatus: Record<string, number>;
}

export interface IncidentMetadataDto {
  categories: string[];
  priorities: { value: string; label: string; description: string; slaTarget: string }[];
  hazardTags: string[];
  bdrrmcHotline: string;
  suggestedHotlines: SuggestedHotlineDto[];
  suffixes?: string[];
  affiliations?: string[];
  puroks?: string[];
  responseUnits?: string[];
  hazardTagsByCategory?: Record<string, string[]>;
  subCategoriesByCategory?: Record<string, { id: string; label: string; priority: string; basis: string }[]>;
}

export interface IncidentFormState {
  /** Step 01 name parts (desktop). reporterName is built from them when the report is sent. */
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  reporterName: string;
  reporterAffiliation: string;
  reporterContact: string;
  keepConfidential: boolean;
  category: IncidentCategory | null;
  /** Step 02 sub-category id (see SUB_CATEGORIES); it sets the priority. */
  subCategory: string | null;
  /** Text typed when the sub-category is "Other / Specify Issue". */
  customIssue: string;
  priority: IncidentPriority | null;
  authoritiesNotified: boolean;
  /** Step 03.2 (desktop): Purok / Zone and street or landmark. locationText is built from them. */
  purok: string;
  street: string;
  locationText: string;
  dateObserved: string;
  timeObserved: string;
  latitude: number | null;
  longitude: number | null;
  gpsAccuracyMeters: number | null;
  hazardTags: string[];
  description: string;
  visibleHazards: string;
  estimatedAffectedPeople: string;
  evidenceFiles: File[];
}
