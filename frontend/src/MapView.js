import React from "react";
import { MapContainer, TileLayer, CircleMarker } from "react-leaflet";

export default function MapView({ data }) {
  const center = [28.6139, 77.2090]; // New Delhi default
  const zoom = 6;

  const colorFor = (hazard) => {
    if (hazard === "high") return "red";
    if (hazard === "medium") return "orange";
    if (hazard === "low") return "yellow";
    return "green";
  };

  return (
    <MapContainer center={center} zoom={zoom} style={{ height: "90vh", width: "100%" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {data && data.features && data.features.map((f, i) => {
        const coords = f.geometry.coordinates; // [lon, lat]
        const lat = coords[1];
        const lon = coords[0];
        const hazard = f.properties.hazard;
        const radius = 3000 / (1 + i%10); // visual size tweak
        return (
          <CircleMarker
            key={i}
            center={[lat, lon]}
            radius={5}
            pathOptions={{ color: colorFor(hazard), fillOpacity: 0.7 }}
          />
        );
      })}
    </MapContainer>
  );
}
