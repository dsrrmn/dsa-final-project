import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import type { LatLng } from '../../../types/dashboard';

interface FlyToCenterProps {
  position: LatLng | null;
}

/** Pans the map to the selected evacuation center. */
export function FlyToCenter({ position }: FlyToCenterProps) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, map.getZoom(), { duration: 0.6 });
  }, [map, position]);
  return null;
}
