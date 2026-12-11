import type { EvacuationCenter, LatLng } from './dashboard';

/** An evacuation center plus what routing needs to know about it. */
export interface EvacuationSite extends EvacuationCenter {
  /** Key of the ROAD_NODES entry where this center joins the road graph. */
  roadNode: string;
  /** Street named in the route summary. */
  via: string;
}

/** A center with its distance worked out along the roads from the user's location. */
export interface RoutedCenter extends EvacuationSite {
  walkMinutes: number;
  /** Points to draw: the user, each road node on the shortest path, then the center. */
  path: LatLng[];
}

/** Which icon the center gets in the Evacuation Plans list. */
export type CenterKind = 'court' | 'hall' | 'school';

/** Capacity and planning details for one center (static, from the barangay's evacuation plan). */
export interface CenterPlan {
  kind: CenterKind;
  evacuees: number;
  capacity: number;
  families: number;
  coverage: string;
  planningArea: string;
  /** Set by an admin to mark the center Full whatever its head count. */
  isFull?: boolean;
}

export type PlanningZoneId = 'coastal' | 'inland';

/** A planning area outlined on the Evacuation Plans map. */
export interface PlanningZone {
  id: PlanningZoneId;
  name: string;
  polygon: LatLng[];
}
