import { useMapEvents } from 'react-leaflet';
import type { LatLng } from '../../../types/dashboard';

/** Clicking (or tapping) the map moves "your location" there. Place inside a MapContainer. */
export function PickLocationOnClick({ onPick }: { onPick: (position: LatLng) => void }) {
  useMapEvents({
    click: (event) => onPick([event.latlng.lat, event.latlng.lng]),
  });
  return null;
}
