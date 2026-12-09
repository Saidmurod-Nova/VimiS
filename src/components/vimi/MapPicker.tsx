import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { LocateFixed, Loader2, MapPin, RotateCcw } from "lucide-react";
import { GhostButton, SecondaryButton } from "./VimiButton";
import { getCurrentPosition, detectNearestLocation } from "@/lib/location";

const iconUrl = typeof markerIcon === "string" ? markerIcon : markerIcon?.src;
const shadowUrl = typeof markerShadow === "string" ? markerShadow : markerShadow?.src;

const icon = L.icon({
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function MapPicker({ value, onChange, onDetected = undefined }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const marker = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [pos, setPos] = useState(value || null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [locationError, setLocationError] = useState("");
  const [detecting, setDetecting] = useState(false);

  const set = (p) => { setPos(p); setLocationError(""); onChangeRef.current(p); };

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!mapElement.current) return;

    const leafletMap = L.map(mapElement.current, { scrollWheelZoom: true }).setView([41.3111, 69.2406], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap"
    }).addTo(leafletMap);
    leafletMap.on("click", (event) => {
      const point = { lat: event.latlng.lat, lng: event.latlng.lng };
      setPos(point);
      setLocationError("");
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
      marker.current.on("dragend", (event) => {
        const location = event.target.getLatLng();
        const nextPoint = { lat: location.lat, lng: location.lng };
        setPos(nextPoint);
        setLocationError("");
        onChangeRef.current(nextPoint);
      });
    } else {
      marker.current.setLatLng(point);
    }
  }, [map, pos]);

  const detect = async () => {
    setDetecting(true);
    setLocationError("");
    try {
      const point = await getCurrentPosition();
      set(point);
      if (onDetected) {
        const place = await detectNearestLocation(point);
        if (place) onDetected(place);
      }
    } catch (error) {
      setLocationError(error?.message || "Joylashuv aniqlanmadi. Qayta urinib ko‘ring yoki xaritada nuqtani tanlang.");
    } finally {
      setDetecting(false);
    }
  };

  const clear = () => {
    setPos(null);
    setLocationError("");
    onChange(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <SecondaryButton type="button" className="h-10 flex-1" onClick={detect} disabled={detecting}>
          {detecting
            ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
            : <LocateFixed className="mr-1.5 h-4 w-4" aria-hidden="true" />}
          {detecting ? "Joylashuv aniqlanmoqda..." : "Joriy joylashuvni olish"}
        </SecondaryButton>
        {pos && (
          <GhostButton type="button" className="h-10 gap-2" onClick={clear}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Nuqtani tozalash
          </GhostButton>
        )}
      </div>
      {locationError && (
        <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {locationError}
        </p>
      )}
      <div
        ref={mapElement}
        className="relative z-0 h-[280px] w-full overflow-hidden rounded-2xl border border-border sm:h-[340px]"
      />
      <div className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>{pos
          ? `Nuqta tanlandi: ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}. Aniqligini tekshirish uchun belgini suring.`
            : "Xaritadagi manzil nuqtasini bosing yoki joylashuvni aniqlab, belgini kerakli joyga suring."}</p>
      </div>
    </div>
  );
}