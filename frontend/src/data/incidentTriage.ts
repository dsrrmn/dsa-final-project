import fireIcon from '../assets/incident-report/category/fire.svg';
import crimeIcon from '../assets/incident-report/category/crime.svg';
import medicalIcon from '../assets/incident-report/category/medical.svg';
import rescueIcon from '../assets/incident-report/category/rescue.svg';
import utilityIcon from '../assets/incident-report/category/utility.svg';
import otherIcon from '../assets/incident-report/category/other.svg';
import type { IncidentCategory, IncidentPriority } from '../features/incident-report/types';

/**
 * Rule-based triage for the desktop incident report (Figma: "<CATEGORY> Sub Category Dropdown"
 * and "<CATEGORY> AUTO-ASSIGNED PRIORITY LEVEL" components). Picking a sub-category assigns the
 * priority and SLA; the reporter no longer chooses the priority by hand.
 */

/** Category buttons on step 02, with the Figma icon (iconify sets used in the design). */
export const CATEGORY_BUTTONS: readonly { value: IncidentCategory; label: string; icon: string }[] = [
  { value: 'fire', label: 'FIRE', icon: fireIcon },
  { value: 'crime', label: 'CRIME', icon: crimeIcon },
  { value: 'medical', label: 'MEDICAL', icon: medicalIcon },
  { value: 'rescue', label: 'RESCUE', icon: rescueIcon },
  { value: 'utility', label: 'UTILITY', icon: utilityIcon },
  { value: 'other', label: 'OTHER', icon: otherIcon },
];

export interface PriorityMeta {
  code: 'P1' | 'P2' | 'P3' | 'P4';
  /** "CRITICAL (PRIORITY 1)" */
  label: string;
  sla: string;
}

export const PRIORITY_META: Record<IncidentPriority, PriorityMeta> = {
  critical: { code: 'P1', label: 'CRITICAL (PRIORITY 1)', sla: 'SLA: < 5 mins dispatch' },
  high: { code: 'P2', label: 'HIGH (PRIORITY 2)', sla: 'SLA: < 15 mins dispatch' },
  medium: { code: 'P3', label: 'MEDIUM (PRIORITY 3)', sla: 'SLA: < 1 hour dispatch' },
  low: { code: 'P4', label: 'LOW (PRIORITY 4)', sla: 'SLA: < Same Day Dispatch' },
};

/** Id of the "Other / Specify Issue ..." entry every category ends with. */
export const CUSTOM_SUB_CATEGORY = 'other';

export interface SubCategory {
  id: string;
  /** Name shown in the dropdown and in the priority card, e.g. "Trapped Individuals". */
  label: string;
  priority: IncidentPriority;
  basis: string;
}

function sub(label: string, priority: IncidentPriority, basis: string): SubCategory {
  return { id: label, label, priority, basis };
}

function custom(basis: string): SubCategory {
  return { id: CUSTOM_SUB_CATEGORY, label: 'Other (Custom Issue)', priority: 'medium', basis };
}

export const SUB_CATEGORIES: Record<IncidentCategory, readonly SubCategory[]> = {
  rescue: [
    sub('Trapped Individuals', 'critical', 'Immediate threat to human life; persons trapped require instant extraction.'),
    sub('Swiftwater / Flash Flood Rescue', 'critical', 'Fast-rising water poses immediate drowning risk; priority life-safety response.'),
    sub('Landslide / Structural Collapse', 'critical', 'Active ground movement or collapse threatens lives and nearby structures.'),
    sub('Stranded Commuters / Vehicles', 'high', 'Urgent assistance required before water or hazard levels escalate.'),
    sub('Fallen Tree Blocking Exit', 'high', 'Active evacuation route obstruction requiring rapid clearing.'),
    sub('Minor Roadway Debris / Non-Blocking Branch', 'medium', 'Timely clearing needed to prevent vehicular or pedestrian hazards.'),
    sub('Post-Storm Property / Roof Check Request', 'low', 'Routine post-incident safety inspection scheduled during desk hours.'),
    custom('Custom rescue issue logged for BDRRMC dispatcher assessment and triage.'),
  ],
  fire: [
    sub('Residential / Structural Fire', 'critical', 'Active structure fire threatens lives and neighboring homes.'),
    sub('Electrical Fire / Transformer Explosion', 'critical', 'High-voltage fire hazard requiring immediate BFP & ALECO isolation.'),
    sub('Gas Leak / Chemical Spill', 'critical', 'Toxic or explosive hazard requiring immediate evacuation and containment.'),
    sub('Grass / Brush Fire', 'high', 'Active outdoor fire that may spread to residential zones if uncontained.'),
    sub('Smoke Sighting (Unconfirmed Source)', 'high', 'Urgent verification needed to prevent a full-scale fire.'),
    sub('Illegal Backyard / Trash Burning', 'medium', 'Smoke nuisance and minor fire risk requiring Barangay Tanod intervention.'),
    sub('Fire Extinguisher / Hydrant Inspection Request', 'low', 'Routine fire safety equipment maintenance and check.'),
    custom('Custom fire-related report logged for BDRRMC and BFP triage.'),
  ],
  medical: [
    sub('Cardiac Arrest / Unconscious Person', 'critical', 'Life-threatening medical emergency requiring immediate CPR/AED and ambulance.'),
    sub('Severe Bleeding / Trauma', 'critical', 'Critical blood loss or major trauma requiring immediate emergency care.'),
    sub('Difficulty Breathing / Severe Allergic Reaction', 'critical', 'Acute airway compromise requiring immediate medical intervention.'),
    sub('High Fever / Acute Pregnancy Complication', 'high', 'Urgent patient transport needed to nearest hospital or birthing facility.'),
    sub('Minor Injury / First Aid Needed', 'medium', 'Non-life-threatening wound or sprain needing BDRRMC first aid.'),
    sub('Heat Exhaustion / Mild Fainting', 'medium', 'Needs timely hydration, vitals check, and medical observation.'),
    sub('Routine Blood Pressure / Health Desk Assistance', 'low', 'Non-emergency health center assistance or senior wellness check.'),
    custom('Custom medical concern logged for BDRRMC health unit review.'),
  ],
  crime: [
    sub('Active Violence / Armed Threat', 'critical', 'Immediate threat to public safety requiring urgent PNP & Tanod response.'),
    sub('Robbery / Break-in in Progress', 'critical', 'Active criminal threat requiring immediate law enforcement dispatch.'),
    sub('Suspicious Individual / Trespassing Alert', 'high', 'Active perimeter security concern requiring immediate Tanod patrol.'),
    sub('Vehicular Accident (No Severe Injury)', 'medium', 'Traffic incident requiring barangay traffic control and documentation.'),
    sub('Noise / Public Disturbance', 'medium', 'Community peace-and-order issue handled by Barangay Tanod.'),
    sub('Lost Property / Minor Blotter Entry', 'low', 'Routine barangay desk documentation and blotter recording.'),
    custom('Custom peace-and-order report logged for Tanod & PNP review.'),
  ],
  utility: [
    sub('Submerged Live Transformer / Electrocution Risk', 'critical', 'Immediate lethal electrical hazard in flooded area requiring instant power cut.'),
    sub('Downed Live Power Line', 'high', 'Electrocution and fire hazard requiring immediate perimeter cordon.'),
    sub('Burst Water Main / Major Pipe Leak', 'high', 'Roadway flooding and water supply disruption needing urgent utility action.'),
    sub('Sagging Telecom / Cable Wire', 'medium', 'Low-hanging cable posing clearance hazard to passing vehicles.'),
    sub('Localized Power Outage', 'low', 'Routine utility outage logged for ALECO coordination.'),
    sub('Clogged Drainage / Canal', 'low', 'Preventive maintenance task for barangay clearing crew.'),
    sub('Broken Streetlight', 'low', 'Routine electrical repair scheduled by barangay maintenance.'),
    custom('Custom utility issue logged for barangay maintenance & liaison review.'),
  ],
  other: [
    sub('Unidentified Chemical / Hazardous Spill', 'critical', 'Potentially toxic or flammable material requiring immediate evacuation.'),
    sub('Aggressive Stray Animal Attacking Residents', 'high', 'Active physical threat requiring urgent containment and medical check.'),
    sub('Hazardous Road Obstruction', 'medium', 'Debris or obstacle requiring timely clearing for motorist safety.'),
    sub('General Barangay Assistance / Facility Request', 'low', 'Routine community concern handled during regular desk hours.'),
    custom('Custom community report logged for BDRRMC dispatcher triage.'),
  ],
};

/** Dropdown text: "Trapped Individuals [P1]" or "Other / Specify Issue ... [P3 Default]". */
export function subCategoryOptionLabel(item: SubCategory): string {
  return item.id === CUSTOM_SUB_CATEGORY
    ? 'Other / Specify Issue ... [P3 Default]'
    : `${item.label} [${PRIORITY_META[item.priority].code}]`;
}

/** Priority card heading: "CRITICAL (PRIORITY 1) — Trapped Individuals". */
export function priorityCardTitle(item: SubCategory): string {
  return item.id === CUSTOM_SUB_CATEGORY
    ? 'MEDIUM (Priority 3) — Other (Custom Issue)'
    : `${PRIORITY_META[item.priority].label} — ${item.label}`;
}

export function findSubCategory(category: IncidentCategory | null, id: string | null): SubCategory | null {
  if (!category || !id) return null;
  return SUB_CATEGORIES[category].find((item) => item.id === id) ?? null;
}

/** "RULE-BASED PRIORITY CRITERIA (BASIS FOR AUTOMATIC TRIAGE)" boxes. */
export const PRIORITY_CRITERIA: readonly { title: string; body: string }[] = [
  { title: 'P1 • Critical (< 5m)', body: 'Life-threatening emergencies (active fire, trapped persons, cardiac arrest, armed threat).' },
  { title: 'P2 • High (< 15m)', body: 'Urgent active hazards (live downed wires, stranded commuters, brush fire, blocked exit).' },
  { title: 'P3 • Medium (< 1h)', body: 'Timely attention needed (minor first aid, heat exhaustion, road obstruction, minor crash).' },
  { title: 'P4 • Low (Same-day)', body: 'Routine maintenance & non-urgent utility issues (clogged drainage, busted streetlight).' },
];

/** Step 03.3 tags that insert text into the description (Figma: "<CATEGORY> - Auto-insert tags"). */
export const AUTO_INSERT_TAGS: Record<IncidentCategory, readonly string[]> = {
  rescue: ['Trapped Individuals', 'Rising Floodwater', 'Stranded Commuters', 'Blocked evacuation route', 'Needs rescue boat'],
  fire: [
    'Active fire / heavy smoke',
    'Trapped occupants inside',
    'Spreading to nearby houses',
    'Gas leak / explosion risk',
    'Needs fire truck access',
  ],
  medical: [
    'Unconscious / unresponsive',
    'Heavy bleeding / trauma',
    'Difficulty breathing',
    'Elderly / pregnant patient',
    'Needs ambulance / stretcher',
  ],
  crime: [
    'Armed suspect / weapon seen',
    'Ongoing physical assault',
    'Robbery / break-in in progress',
    'Suspect fled the area',
    'Needs immediate Tanod / PNP',
  ],
  utility: [
    'Live / sparking power line',
    'Leaning / fallen electric pole',
    'Burst water pipe / street flood',
    'Clogged / overflowing drainage',
    'Transformer explosion / outage',
  ],
  other: [
    'Fallen tree blocking road',
    'Minor landslide / debris',
    'Hazardous open manhole',
    'Public safety / crowd disturbance',
    'Needs barangay inspection',
  ],
};

/** Step 01 dropdowns. */
export const SUFFIX_OPTIONS: readonly string[] = ['None', 'Jr.', 'Sr.', 'II', 'III', 'IV'];
export const AFFILIATION_OPTIONS: readonly string[] = [
  'Barangay Resident',
  'Barangay Official',
  'Barangay Tanod',
  'Responder',
  'Passerby',
];

/** Step 03.2 Purok / Zone dropdown. */
export const PUROK_OPTIONS: readonly string[] = ['Purok 1', 'Purok 2', 'Purok 3'];
