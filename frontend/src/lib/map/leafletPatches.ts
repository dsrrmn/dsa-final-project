import L from 'leaflet';

/**
 * Leaflet 1.9 ends a zoom animation with a 250ms timer. If the map is removed first
 * (for example, Exit right after zooming), the timer reads the deleted map pane and throws
 * "Cannot read properties of undefined (reading '_leaflet_pos')" (Leaflet issues #6929, #8236).
 * Skip the callback once the map is gone.
 */
interface ZoomTransitionInternals {
  _mapPane?: HTMLElement;
  _onZoomTransitionEnd: (this: ZoomTransitionInternals) => void;
}

const proto = L.Map.prototype as unknown as ZoomTransitionInternals;
const original = proto._onZoomTransitionEnd;

proto._onZoomTransitionEnd = function onZoomTransitionEnd(this: ZoomTransitionInternals) {
  if (!this._mapPane) return;
  original.call(this);
};
