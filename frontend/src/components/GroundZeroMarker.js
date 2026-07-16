// GroundZeroMarker.js
// ─────────────────────────────────────────────────────────────────
// Custom pulsing SVG marker for the detonation/incident epicenter.
// Renders as a Leaflet DivIcon with CSS pulse animation.
// ─────────────────────────────────────────────────────────────────

import React from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";

const MARKER_HTML = `
  <div class="ground-zero-marker" style="display:flex;align-items:center;justify-content:center;width:40px;height:40px;">
    <div class="pulse-ring" style="position:absolute;left:8px;top:8px;"></div>
    <div class="pulse-ring" style="position:absolute;left:8px;top:8px;animation-delay:0.7s;"></div>
    <div class="pulse-dot"></div>
  </div>
`;

const groundZeroIcon = L.divIcon({
  html: MARKER_HTML,
  className: "",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

export default function GroundZeroMarker({ position, name }) {
  if (!position) return null;

  return (
    <Marker position={position} icon={groundZeroIcon}>
      <Popup>
        <div style={{ fontFamily: "var(--font-family)", padding: "4px 0" }}>
          <strong style={{ fontSize: "0.875rem" }}>☢ Ground Zero</strong>
          {name && (
            <div style={{ fontSize: "0.75rem", color: "#8e8e93", marginTop: 2 }}>
              {name}
            </div>
          )}
          <div style={{ fontSize: "0.6875rem", color: "#aeaeb2", marginTop: 4 }}>
            {position[0].toFixed(4)}°N, {position[1].toFixed(4)}°E
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
