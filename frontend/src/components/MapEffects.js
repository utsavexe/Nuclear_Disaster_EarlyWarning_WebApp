// MapEffects.js
// ─────────────────────────────────────────────────────────────────
// Handles smooth camera transitions when simulation results arrive.
// Uses Leaflet's flyToBounds with easing for a polished feel.
// ─────────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import { useMap } from "react-leaflet";

export default function MapEffects({ bounds }) {
  const map = useMap();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleMediaQueryChange = (e) => {
      setIsMobile(e.matches);
    };
    setIsMobile(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleMediaQueryChange);
      return () => mediaQuery.removeEventListener("change", handleMediaQueryChange);
    } else {
      mediaQuery.addListener(handleMediaQueryChange);
      return () => mediaQuery.removeListener(handleMediaQueryChange);
    }
  }, []);

  useEffect(() => {
    if (!bounds) return;

    const leafletBounds = [
      [bounds.south, bounds.west],
      [bounds.north, bounds.east],
    ];

    map.flyToBounds(leafletBounds, {
      padding: isMobile ? [20, 20] : [60, 60],
      duration: isMobile ? 1.0 : 1.5,
      easeLinearity: 0.25,
      maxZoom: 13,
    });
  }, [bounds, map, isMobile]);

  return null;
}
