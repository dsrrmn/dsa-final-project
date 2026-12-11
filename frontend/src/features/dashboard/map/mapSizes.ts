import type { MapSize } from '../../../types/dashboard';

interface MapSizeClasses {
  zoomGroup: string;
  gap: string;
  zoomIn: string;
  zoomOut: string;
  locate: string;
  zoomInIcon: string;
  zoomOutIcon: string;
  locateIcon: string;
  /** Zoom in / out drawn as separate buttons (gap between them) instead of one joined pair. */
  separateZoom: boolean;
  layers: string;
  /** Height and padding of the Map Layers button; it matches Download Map on the expanded map. */
  buttonBox: string;
  layersRadius: string;
  layersRadiusOpen: string;
  download: string;
  downloadIcon: string;
}

/** Control sizes and positions for the dashboard card (Figma 413:354) and the expanded map (729:3662). */
export const MAP_SIZES: Record<MapSize, MapSizeClasses> = {
  compact: {
    zoomGroup: 'top-4.5 left-4',
    gap: 'gap-2',
    zoomIn: 'size-map-control',
    zoomOut: 'size-map-control',
    locate: 'size-map-control',
    zoomInIcon: 'size-6.25',
    zoomOutIcon: 'size-5',
    locateIcon: 'size-5.75',
    separateZoom: false,
    layers: 'top-4.5 right-4',
    buttonBox: 'h-7 pr-2 pl-2.5',
    layersRadius: 'rounded-control',
    layersRadiusOpen: 'rounded-t-control',
    download: 'right-4 bottom-4 h-9 w-38.5 gap-2.5 pl-3.75 text-caption rounded-card',
    downloadIcon: 'size-4.25',
  },
  expanded: {
    // 32px buttons with 16px icons, 6px apart, 16px from the map's top-left corner.
    zoomGroup: 'top-4 left-4',
    gap: 'gap-1.5',
    zoomIn: 'size-8',
    zoomOut: 'size-8',
    locate: 'size-8',
    zoomInIcon: 'size-4',
    zoomOutIcon: 'size-4',
    locateIcon: 'size-4',
    separateZoom: true,
    // 16px from the right edge; Download sits 16px above the attribution strip.
    layers: 'top-4 right-4',
    buttonBox: 'h-9 px-3',
    layersRadius: 'rounded-card',
    layersRadiusOpen: 'rounded-t-card',
    download: 'right-4 bottom-8.25 h-9 px-3 gap-2 text-subtitle rounded-card',
    downloadIcon: 'size-4.5',
  },
};
