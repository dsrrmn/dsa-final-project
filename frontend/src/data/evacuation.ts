import type { LatLng } from '../types/dashboard';
import type { CenterPlan, EvacuationSite, PlanningZone } from '../types/evacuation';

/**
 * Evacuation Plans data for Barangay 1 (Poblacion), Bacacay, Albay.
 * distanceKm here is only a straight-line fallback from USER_LOCATION: the pages replace it with the
 * road distance worked out by Dijkstra (see features/evacuation/useEvacuationRouting.ts).
 */

export const EVACUATION_MAP_CENTER: LatLng = [13.2933, 123.7936];
export const EVACUATION_MAP_ZOOM = 15;
/** Desktop Evacuation Plans view: close enough to frame both planning zones (Figma 832:5096). */
export const PLANNING_MAP_CENTER: LatLng = [13.2926, 123.7933];
export const PLANNING_MAP_ZOOM = 16;

/** Starting point until the user taps "Your location" or clicks the map. */
export const USER_LOCATION: LatLng = [13.29648, 123.79367];

export const EVACUATION_CENTERS: readonly EvacuationSite[] = [
  {
    id: 'barangay-hall',
    name: 'Barangay 1 Barangay Hall',
    address: 'Barangay 1 (Poblacion), Bacacay',
    coverageArea: 'Purok 1 – Purok 2 & Pier Area',
    coveragePolygon: [
      [13.2971, 123.7934],
      [13.2971, 123.7947],
      [13.2959, 123.7947],
      [13.2959, 123.7934],
    ],
    distanceKm: 0.05,
    position: [13.2967, 123.79408],
    capacity: 50,
    evacuees: 12,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'hall_center',
    via: 'Barangay Road',
  },
  {
    id: 'basketball-court',
    name: 'Barangay 1 Basketball Court',
    address: 'Near the Barangay Hall, Barangay 1, Bacacay',
    coverageArea: 'Purok 2 – Coastal Zone',
    coveragePolygon: [
      [13.2970, 123.7946],
      [13.2970, 123.7960],
      [13.2958, 123.7960],
      [13.2958, 123.7946],
    ],
    distanceKm: 0.14,
    position: [13.29665, 123.79499],
    capacity: 120,
    evacuees: 120,
    isFull: true,
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'court_center',
    via: 'Barangay Road',
  },
  {
    id: 'east-central-school',
    name: 'Bacacay East Central School',
    address: 'Bacacay East Central School, Bacacay',
    coverageArea: 'Barrameda St & Purok 3 – Purok 6',
    coveragePolygon: [
      [13.2909, 123.7913],
      [13.2909, 123.7933],
      [13.2889, 123.7933],
      [13.2889, 123.7913],
    ],
    distanceKm: 0.75,
    position: [13.28987, 123.7923],
    capacity: 300,
    evacuees: 185,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'school_center',
    via: 'Municipal Road',
  },
];

/**
 * Capacity and planning details per center, shown on the Evacuation Plans list (Figma 2245:10400, 2245:10399, 2245:10398).
 * Static planning data from the barangay's evacuation plan; the backend only knows locations and routing.
 */
export const CENTER_PLANS: Readonly<Record<string, CenterPlan>> = {
  'basketball-court': {
    kind: 'court',
    evacuees: 123,
    capacity: 150,
    families: 31,
    coverage: 'Purok 1 & 2 (Primary Mass intake)',
    planningArea: 'Coastal / Low-Lying - Reroutes to BECS in Severe Weather',
  },
  'barangay-hall': {
    kind: 'hall',
    evacuees: 60,
    capacity: 60,
    families: 10,
    coverage: 'Purok 1 & 2 (Priority / Seniors & PWD)',
    planningArea: 'Coastal / Low-Lying - Command Post',
  },
  'east-central-school': {
    kind: 'school',
    evacuees: 160,
    capacity: 450,
    families: 40,
    coverage: 'Purok 3 (Western sector) and All-Barangay Overflow (Purok 1-3)',
    planningArea: 'Elevated Inland Zone - Main relocation hub when centers reach capacity or during severe weather',
  },
};

/** Planning areas drawn on the Evacuation Plans map and listed in its legend (Figma 2334:5414, 2245:10392). Outlines are approximate. */
export const PLANNING_ZONES: readonly PlanningZone[] = [
  {
    id: 'coastal',
    name: 'Coastal & Low-Lying Zone ( Purok 1 & 2 )',
    // Shore strip around the Barangay Hall and Basketball Court, with a tongue south toward the church (Figma 2334:5414).
    polygon: [
      [13.2984, 123.7915],
      [13.2980, 123.7945],
      [13.2983, 123.7972],
      [13.2966, 123.7970],
      [13.2962, 123.7948],
      [13.2950, 123.7930],
      [13.2948, 123.7920],
      [13.2962, 123.7914],
    ],
  },
  {
    id: 'inland',
    name: 'Elevated Inland Zone ( Purok 3-7 )',
    polygon: [
      [13.2942, 123.7893],
      [13.2918, 123.7962],
      [13.2872, 123.7951],
      [13.2866, 123.7932],
      [13.2884, 123.7868],
    ],
  },
];
