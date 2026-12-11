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
    name: 'Barangay Hall',
    address: 'Brgy. Poblacion, Bacacay',
    distanceKm: 0.05,
    position: [13.2967, 123.79408],
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'hall_center',
    via: 'Barangay Road',
  },
  {
    id: 'basketball-court',
    name: 'Brgy. 1 Covered Basketball Court',
    address: 'Pier Rd, Bacacay',
    distanceKm: 0.14,
    position: [13.29665, 123.79499],
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'court_center',
    via: 'Barangay Road',
  },
  {
    id: 'east-central-school',
    name: 'Bacacay East Central School',
    address: 'Barrameda St, Bacacay',
    distanceKm: 0.75,
    position: [13.28987, 123.7923],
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
    coverage: 'Purok 3 - 7 & Coastal Overflow',
    planningArea: 'Elevated Inland Hub',
  },
};

/** Planning areas drawn on the Evacuation Plans map and listed in its legend (Figma 2245:10391, 2245:10392). Outlines are approximate. */
export const PLANNING_ZONES: readonly PlanningZone[] = [
  {
    id: 'coastal',
    name: 'Coastal & Low-Lying Zone ( Purok 1 & 2 )',
    polygon: [
      [13.2984, 123.7905],
      [13.2979, 123.7952],
      [13.2986, 123.7992],
      [13.2958, 123.7998],
      [13.2953, 123.7962],
      [13.2949, 123.7924],
      [13.2962, 123.7903],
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
