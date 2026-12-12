import type {
  DisasterHazardType,
  HazardLandZone,
  HazardRiskLevel,
  LatLng,
  MapLayerKey,
  MapMarker,
  MapZone,
} from '../types/dashboard';
import { EVACUATION_CENTERS } from './evacuation';

/** Map view, default planning zones, and official Barangay 1 (Poblacion, Bacacay) hazard map data. */

export const MAP_CENTER: LatLng = [13.2938, 123.7932];
export const MAP_ZOOM = 15;

export const MAP_LAYERS: readonly { key: MapLayerKey; label: string; dotClass: string }[] = [
  { key: 'upland', label: 'Upland areas', dotClass: 'bg-zone-safe' },
  { key: 'flood', label: 'Flood zones', dotClass: 'bg-primary' },
  { key: 'lahar', label: 'Lahar zones', dotClass: 'bg-danger' },
  { key: 'storm-surge', label: 'Storm surge zones', dotClass: 'bg-purple-600' },
  { key: 'other-hazards', label: 'Other hazard zones', dotClass: 'bg-amber-500' },
  { key: 'evacuation', label: 'Evacuation centers & perimeters', dotClass: 'bg-sky-600' },
];

export const DEFAULT_MAP_LAYERS: Record<MapLayerKey, boolean> = {
  upland: true,
  flood: true,
  lahar: true,
  'storm-surge': true,
  'other-hazards': true,
  evacuation: true,
};

export const SAFE_ZONES: readonly MapZone[] = [
  {
    id: 'safe-1',
    name: 'Upland areas (Purok 3 & BECS Grounds)',
    description: 'Elevated inland terrain near Bacacay East Central School (check hazard layers for lahar or landslide risk)',
    polygon: [
      [13.2954, 123.7879],
      [13.2961, 123.7904],
      [13.2939, 123.7918],
      [13.2916, 123.7907],
      [13.2904, 123.7878],
      [13.2925, 123.7868],
    ],
  },
];

export const DANGER_ZONES: readonly MapZone[] = [
  {
    id: 'danger-1',
    name: 'Purok 1 – Purok 2 Coastal Strip',
    description: 'Prone to storm surge, coastal flooding, and lahar flow',
    polygon: [
      [13.2971, 123.7922],
      [13.2969, 123.7966],
      [13.2952, 123.7968],
      [13.2953, 123.7920],
    ],
  },
];

export const EVACUATION_MARKERS: readonly MapMarker[] = EVACUATION_CENTERS.map(({ id, name, position }) => ({
  id,
  name,
  position,
}));

export const HAZARD_TYPE_META: Record<
  DisasterHazardType,
  { label: string; defaultDescription: string; badgeClass: string; color: string }
> = {
  lahar: {
    label: 'Lahar',
    defaultDescription: 'This zone is susceptible to lahar flow during volcanic eruptions or heavy rainfall.',
    badgeClass: 'border-danger/35 bg-danger/12 text-danger',
    color: '#e63539',
  },
  flood: {
    label: 'Flood',
    defaultDescription: 'This zone is susceptible to flooding during prolonged or intense rainfall.',
    badgeClass: 'border-primary/35 bg-primary/12 text-primary',
    color: '#1f5fa8',
  },
  'storm-surge': {
    label: 'Storm Surge',
    defaultDescription: 'This coastal zone is susceptible to storm surge inundation during tropical cyclones.',
    badgeClass: 'border-purple-600/35 bg-purple-600/12 text-purple-700',
    color: '#7e22ce',
  },
  landslide: {
    label: 'Landslide',
    defaultDescription: 'This sloped zone is susceptible to soil erosion and landslides.',
    badgeClass: 'border-amber-600/35 bg-amber-500/15 text-amber-800',
    color: '#d97706',
  },
  typhoon: {
    label: 'Typhoon',
    defaultDescription: 'This zone is exposed to severe typhoon winds and flying debris.',
    badgeClass: 'border-sky-600/35 bg-sky-500/15 text-sky-800',
    color: '#0284c7',
  },
  earthquake: {
    label: 'Earthquake',
    defaultDescription: 'This zone has elevated seismic ground-shaking or liquefaction risk.',
    badgeClass: 'border-orange-600/35 bg-orange-500/15 text-orange-800',
    color: '#ea580c',
  },
  fire: {
    label: 'Fire',
    defaultDescription: 'This dense residential zone has high fire spread susceptibility.',
    badgeClass: 'border-red-600/35 bg-red-500/15 text-red-700',
    color: '#dc2626',
  },
};

export const HAZARD_RISK_META: Record<
  HazardRiskLevel,
  { label: string; zoneClass: string; pillClass: string }
> = {
  'very-high': {
    label: 'Very High',
    zoneClass: 'map-zone map-zone--very-high',
    pillClass: 'bg-danger text-white',
  },
  high: {
    label: 'High',
    zoneClass: 'map-zone map-zone--high',
    pillClass: 'bg-orange-500 text-white',
  },
  moderate: {
    label: 'Moderate',
    zoneClass: 'map-zone map-zone--moderate',
    pillClass: 'bg-purple-600 text-white',
  },
  low: {
    label: 'Low',
    zoneClass: 'map-zone map-zone--low',
    pillClass: 'bg-zone-safe text-white',
  },
};

/**
 * Default Barangay 1 (Poblacion, Bacacay) hazard zones derived from the official
 * Flood Susceptibility, Lahar Susceptibility, and Storm Surge maps.
 */
export const DEFAULT_HAZARD_ZONES: readonly HazardLandZone[] = [
  {
    id: 'default-flood-purok1',
    name: 'Purok 1 Flood Channel (Very High)',
    hazardType: 'flood',
    riskLevel: 'very-high',
    description:
      'Very High Susceptibility to Flooding — active low-lying channel and coastal strip around Purok 1.',
    polygon: [
      [13.2965, 123.7915],
      [13.2963, 123.7938],
      [13.2954, 123.7937],
      [13.2949, 123.7927],
      [13.2951, 123.7918],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-flood-western-channel',
    name: 'Western Flood Channel (Very High)',
    hazardType: 'flood',
    riskLevel: 'very-high',
    description:
      'Very High Susceptibility to Flooding — western low-lying channel shown by the official Barangay 1 flood map.',
    polygon: [
      [13.2968, 123.7828],
      [13.2970, 123.7892],
      [13.2953, 123.7894],
      [13.2939, 123.7881],
      [13.2908, 123.7858],
      [13.2895, 123.7830],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-flood-purok2',
    name: 'Purok 2 Coastal Flood Zone (High)',
    hazardType: 'flood',
    riskLevel: 'high',
    description:
      'High Susceptibility to Flooding — coastal residential zone around Barangay Hall and the Basketball Court.',
    polygon: [
      [13.2964, 123.7938],
      [13.2963, 123.7963],
      [13.2950, 123.7961],
      [13.2949, 123.7938],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-flood-coastal-band',
    name: 'Coastal Barangay 1 Moderate Flood Belt',
    hazardType: 'flood',
    riskLevel: 'moderate',
    description:
      'Moderate Susceptibility to Flooding — Areas inundated with less than 1.0 meter flood height during prolonged heavy rainfall.',
    polygon: [
      [13.2972, 123.7878],
      [13.2970, 123.7968],
      [13.2962, 123.7967],
      [13.2962, 123.7948],
      [13.2951, 123.7945],
      [13.2953, 123.7891],
      [13.2960, 123.7878],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-flood-low',
    name: 'Purok 3 & Inland Low Flood Zone',
    hazardType: 'flood',
    riskLevel: 'low',
    description:
      'Low Susceptibility to Flooding — inland and upland portions of Purok 3 and adjacent Barangay 1 areas.',
    polygon: [
      [13.2957, 123.7868],
      [13.2960, 123.7908],
      [13.2941, 123.7920],
      [13.2918, 123.7909],
      [13.2908, 123.7875],
      [13.2926, 123.7866],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-lahar-purok1',
    name: 'Purok 1 Lahar Flow Corridor (Highly Prone)',
    hazardType: 'lahar',
    riskLevel: 'very-high',
    description:
      'Areas highly prone to lahar flow along Purok 1 and the central coastal channel.',
    polygon: [
      [13.2966, 123.7914],
      [13.2965, 123.7937],
      [13.2953, 123.7935],
      [13.2949, 123.7924],
      [13.2951, 123.7916],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-lahar-purok2',
    name: 'Purok 2 & Purok 3 Lahar Zone (Moderate)',
    hazardType: 'lahar',
    riskLevel: 'moderate',
    description:
      'Areas moderately prone to lahar across Purok 2 and portions of Purok 3.',
    polygon: [
      [13.2970, 123.7868],
      [13.2970, 123.7965],
      [13.2955, 123.7962],
      [13.2953, 123.7940],
      [13.2948, 123.7924],
      [13.2951, 123.7898],
      [13.2960, 123.7874],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-lahar-low',
    name: 'Inland Low Lahar Susceptibility',
    hazardType: 'lahar',
    riskLevel: 'low',
    description:
      'Areas least prone to lahar within the upland and inland portions of the mapped barangay.',
    polygon: [
      [13.2960, 123.7862],
      [13.2952, 123.7900],
      [13.2935, 123.7896],
      [13.2910, 123.7870],
      [13.2902, 123.7855],
      [13.2920, 123.7838],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-surge-5m',
    name: 'Barangay 1 Shoreline (Storm Surge <= 5m)',
    hazardType: 'storm-surge',
    riskLevel: 'very-high',
    description:
      'Within 5 meters elevation above sea level — Immediate danger of life-threatening coastal inundation within 48 hours of a storm surge warning.',
    polygon: [
      [13.2970, 123.7878],
      [13.2970, 123.7968],
      [13.2963, 123.7967],
      [13.2962, 123.7945],
      [13.2958, 123.7925],
      [13.2959, 123.7890],
    ],
    active: true,
    isDefault: true,
  },
  {
    id: 'default-surge-7m',
    name: 'Purok 1–3 Inundation Band (Storm Surge <= 7m)',
    hazardType: 'storm-surge',
    riskLevel: 'moderate',
    description:
      'Within 7 meters elevation above sea level — Households in this coastal band should prepare for rising water moving inland.',
    polygon: [
      [13.2964, 123.7870],
      [13.2962, 123.7969],
      [13.2947, 123.7964],
      [13.2945, 123.7938],
      [13.2942, 123.7916],
      [13.2945, 123.7880],
    ],
    active: true,
    isDefault: true,
  },
];

export interface OfficialHazardMapMeta {
  id: 'flood' | 'lahar' | 'storm-surge';
  title: string;
  subtitle: string;
  image: string;
  publishedBy: string;
  date: string;
  source: string;
  legend: readonly { label: string; swatchClass: string }[];
}

export const OFFICIAL_HAZARD_MAPS: readonly OfficialHazardMapMeta[] = [
  {
    id: 'flood',
    title: 'Barangay 1 Flood Susceptibility Map',
    subtitle: 'Municipality of Bacacay · Barangay 1 (Scale 1:3600 · WGS 1984)',
    image: '/hazard-maps/flood-susceptibility.jpg',
    publishedBy: 'Barangay Council of Barangay 1',
    date: 'October 21, 2024',
    source: 'MDRRMO, NAMRIA & PHIVOLCS 2018',
    legend: [
      { label: 'Very High Susceptibility to Flooding', swatchClass: 'bg-red-500' },
      { label: 'High Susceptibility to Flooding', swatchClass: 'bg-rose-300' },
      { label: 'Moderate Susceptibility to Flooding', swatchClass: 'bg-purple-500' },
      { label: 'Low Susceptibility to Flooding', swatchClass: 'bg-lime-300' },
    ],
  },
  {
    id: 'lahar',
    title: 'Barangay 1 Lahar Susceptibility Map',
    subtitle: 'Municipality of Bacacay · Barangay 1 (Scale 1:3600 · WGS 1984)',
    image: '/hazard-maps/lahar-susceptibility.jpg',
    publishedBy: 'Barangay Council of Barangay 1',
    date: 'October 21, 2024',
    source: 'MDRRMO, NAMRIA & PHIVOLCS 2018',
    legend: [
      { label: 'Areas Highly Prone to Lahar', swatchClass: 'bg-red-400' },
      { label: 'Areas Moderately Prone to Lahar', swatchClass: 'bg-purple-300' },
      { label: 'Areas Least Prone to Lahar', swatchClass: 'bg-lime-200' },
    ],
  },
  {
    id: 'storm-surge',
    title: 'Barangay 1 Storm Surge Map',
    subtitle: 'Municipality of Bacacay · Barangay 1 (Scale 1:3600 · WGS 1984)',
    image: '/hazard-maps/storm-surge.jpg',
    publishedBy: 'Barangay Council of Barangay 1',
    date: 'October 21, 2024',
    source: 'MDRRMO, NAMRIA & PHIVOLCS 2018',
    legend: [
      { label: 'Within 5 meters elevation above sea level', swatchClass: 'bg-orange-200' },
      { label: 'Within 7 meters elevation above sea level', swatchClass: 'bg-purple-500' },
    ],
  },
];
