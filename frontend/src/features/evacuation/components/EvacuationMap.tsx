import { useState } from 'react';
import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import { PLANNING_MAP_CENTER, PLANNING_MAP_ZOOM, PLANNING_ZONES } from '../../../data/evacuation';
import '../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_MAX_NATIVE_ZOOM, MAP_MAX_ZOOM, MAP_TILE_URL } from '../../../lib/map/mapConfig';
import type { LatLng } from '../../../types/dashboard';
import type { RoutedCenter } from '../../../types/evacuation';
import { FlyToCenter } from './FlyToCenter';
import { MapZoomButtons } from './MapZoomButtons';
import { PickLocationOnClick } from './PickLocationOnClick';
import { PlanningZonesLegend } from './PlanningZonesLegend';

const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });

interface EvacuationMapProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  userLocation: LatLng;
  /** Where the map should fly to. */
  focus: LatLng | null;
  onPickLocation: (position: LatLng) => void;
  onLocate: () => void;
}

/** Map of the evacuation centers (Figma 832:5096). */
export function EvacuationMap({ centers, selectedId, onSelect, userLocation, focus, onPickLocation, onLocate }: EvacuationMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  return (
    <section aria-label="Evacuation map" className="relative h-evac-h min-w-0 flex-1 overflow-hidden rounded-panel bg-white">
      <MapContainer ref={setMap} center={PLANNING_MAP_CENTER} zoom={PLANNING_MAP_ZOOM} maxZoom={MAP_MAX_ZOOM} zoomControl={false} className="size-full">
        <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_MAX_ZOOM} maxNativeZoom={MAP_MAX_NATIVE_ZOOM} />
        {/* className as a prop, not in pathOptions: Leaflet only applies a class when the shape is created. */}
        {PLANNING_ZONES.map((zone) => (
          <Polygon key={zone.id} positions={zone.polygon} className={`map-zone map-zone--${zone.id}`}>
            <Tooltip sticky>{zone.name}</Tooltip>
          </Polygon>
        ))}
        <CircleMarker center={userLocation} radius={7} className="map-user">
          <Tooltip>Your location. Click the map to move it.</Tooltip>
        </CircleMarker>
        {centers.map((center) => (
          <Marker key={center.id} position={center.position} icon={EVAC_ICON} eventHandlers={{ click: () => onSelect(center.id) }}>
            {/* Name shows on hover only, so the labels don't cover the map. */}
            <Tooltip direction="right" offset={[14, -10]} className={`evac-label ${center.id === selectedId ? 'evac-label--selected' : ''}`}>
              {center.name}
            </Tooltip>
          </Marker>
        ))}
        <PickLocationOnClick onPick={onPickLocation} />
        <FlyToCenter position={focus} />
      </MapContainer>

      <button
        type="button"
        onClick={onLocate}
        className="absolute top-7 left-5 z-500 flex h-12 w-45 cursor-pointer items-center gap-2.5 rounded-xl border border-ink-soft bg-card pl-4.5 text-label font-bold text-ink-soft hover:brightness-95"
      >
        <span aria-hidden className="size-3 rounded-full bg-you" />
        Your location
      </button>

      <PlanningZonesLegend />
      <MapZoomButtons map={map} />
    </section>
  );
}
