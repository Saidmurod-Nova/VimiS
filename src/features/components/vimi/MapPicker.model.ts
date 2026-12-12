import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { getCurrentPosition, detectNearestLocation } from '@/lib/geo/location';

export const iconUrl = typeof markerIcon === 'string' ? markerIcon : markerIcon?.src;
export const shadowUrl = typeof markerShadow === 'string' ? markerShadow : markerShadow?.src;
export const icon = L.icon({
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export function useMapPickerModel({ value, onChange, onDetected = undefined }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const marker = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [
    { pos, locationError, detecting },
    { pos: setPos, locationError: setLocationError, detecting: setDetecting },
  ] = useScreenFields('MapPicker', {
    pos: value || null,
    locationError: '',
    detecting: false,
  });
  const [map, setMap] = usePrivateField<L.Map | null>(null);

  const set = (p) => {
    setPos(p);
    setLocationError('');
    onChangeRef.current(p);
  };

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!mapElement.current) return;

    const leafletMap = L.map(mapElement.current, { scrollWheelZoom: true }).setView([41.3111, 69.2406], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(leafletMap);
    leafletMap.on('click', (event) => {
      const point = { lat: event.latlng.lat, lng: event.latlng.lng };
      setPos(point);
      setLocationError('');
      onChangeRef.current(point);
    });

    const invalidate = () => leafletMap.invalidateSize({ pan: false });
    const firstFrame = window.requestAnimationFrame(invalidate);
    const observer = new ResizeObserver(invalidate);
    observer.observe(mapElement.current);
    setMap(leafletMap);

    return () => {
      window.cancelAnimationFrame(firstFrame);
      observer.disconnect();
      marker.current = null;
      leafletMap.remove();
    };
  }, []);

  useEffect(() => {
    setPos(value || null);
  }, [value?.lat, value?.lng]);

  useEffect(() => {
    if (!map) return;
    if (!pos) {
      marker.current?.remove();
      marker.current = null;
      return;
    }

    const point: [number, number] = [pos.lat, pos.lng];
    map.setView(point, map.getZoom());
    if (!marker.current) {
      marker.current = L.marker(point, { icon, draggable: true }).addTo(map);
      marker.current.on('dragend', (event) => {
        const location = event.target.getLatLng();
        const nextPoint = { lat: location.lat, lng: location.lng };
        setPos(nextPoint);
        setLocationError('');
        onChangeRef.current(nextPoint);
      });
    } else {
      marker.current.setLatLng(point);
    }
  }, [map, pos]);

  const detect = async () => {
    setDetecting(true);
    setLocationError('');
    try {
      const point = await getCurrentPosition();
      set(point);
      if (onDetected) {
        const place = await detectNearestLocation(point);
        if (place) onDetected(place);
      }
    } catch (error) {
      setLocationError(
        error?.message || 'Joylashuv aniqlanmadi. Qayta urinib ko‘ring yoki xaritada nuqtani tanlang.',
      );
    } finally {
      setDetecting(false);
    }
  };

  const clear = () => {
    setPos(null);
    setLocationError('');
    onChange(null);
  };

  return { mapElement, pos, locationError, detecting, detect, clear };
}
