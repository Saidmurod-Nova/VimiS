import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const iconUrl = typeof markerIcon === "string" ? markerIcon : markerIcon?.src;
const shadowUrl = typeof markerShadow === "string" ? markerShadow : markerShadow?.src;

const icon = L.icon({
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -34]
});

function MapReady() {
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
  return null;
}

export default function MapView({ branches, onSelect = undefined, className = "" }) {
  const points = branches.filter((b) => b.latitude && b.longitude);
  if (points.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 text-sm text-muted-foreground">
        Joylashuv ma'lumotlari yo'q
      </div>
    );
  }
  /** @type {import("leaflet").LatLngTuple} */
  const center: [number,number] = [points[0].latitude, points[0].longitude];
  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom
        className="relative z-0 h-[360px] w-full overflow-hidden rounded-2xl border border-border"
      >
        <MapReady />
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
        {points.map((b) => (
          <Marker key={b.id} position={[b.latitude, b.longitude]} icon={icon} eventHandlers={{ click: () => onSelect?.(b) }}>
            <Popup>
              <strong>{b.name}</strong>
              <br />
              {b.address || ""}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}