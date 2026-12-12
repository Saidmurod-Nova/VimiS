import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export function useMapReadyModel() {
  const map = useMap();
  useEffect(() => {
    const invalidate = () => map.invalidateSize({ pan: false });
    const firstFrame = window.requestAnimationFrame(invalidate);
    const secondFrame = window.requestAnimationFrame(() => window.requestAnimationFrame(invalidate));
    const observer = new ResizeObserver(invalidate);
    observer.observe(map.getContainer());

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      observer.disconnect();
    };
  }, [map]);
  return {};
}
export function useMapViewModel({ branches, onSelect = undefined, className = '' }) {
  const points = branches.filter((b) => b.latitude && b.longitude);
  if (points.length === 0) {
    return { variant: 0 as const, className };
  }
  /** @type {import("leaflet").LatLngTuple} */
  const center: [number, number] = [points[0].latitude, points[0].longitude];
  return { variant: 1 as const, onSelect, className, points, center };
}
