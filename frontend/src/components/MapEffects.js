// MapEffects.js
// ─────────────────────────────────────────────────────────────────
// Handles smooth camera transitions when simulation results arrive.
// Uses Leaflet's flyToBounds with easing for a polished feel.
// ─────────────────────────────────────────────────────────────────

import { useEffect } from "react";
import { useMap } from "react-leaflet";

export default function MapEffects({ bounds }) {
  const map = useMap();

  useEffect(() => {
    if (!bounds) return;

    const leafletBounds = [
      [bounds.south, bounds.west],
      [bounds.north, bounds.east],
    ];

    map.flyToBounds(leafletBounds, {
      padding: [60, 60],
      duration: 1.5,
      easeLinearity: 0.25,
      maxZoom: 13,
    });
  }, [bounds, map]);

  return null;
}
