// StatsCard.js
// ─────────────────────────────────────────────────────────────────
// Floating glass-card displaying key simulation statistics.
// Shown over the map top-right corner when results are available.
// ─────────────────────────────────────────────────────────────────

import React from "react";

const WIND_DIRS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

function degToCompass(deg) {
  const idx = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
  return WIND_DIRS[idx];
}

export default function StatsCard({ result }) {
  if (!result) return null;

  const outerZone = result.evacuation_zones?.[result.evacuation_zones.length - 1];
  const totalPopulation = result.evacuation_zones?.reduce(
    (sum, z) => sum + (z.population_estimate || 0), 0
  ) || 0;

  return (
    <div className="stats-card glass-card fade-in">
      <div style={{ fontSize: "0.6875rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>
        Simulation Results
      </div>

      <div className="stats-row">
        <span className="stats-label">Location</span>
        <span className="stats-value" style={{ fontFamily: "var(--font-family)", fontSize: "0.8125rem" }}>
          {result.source?.name || "—"}
        </span>
      </div>

      <div className="stats-row">
        <span className="stats-label">Yield</span>
        <span className="stats-value">{result.yield_kt} kt</span>
      </div>

      <div className="stats-row">
        <span className="stats-label">Wind</span>
        <span className="stats-value">
          {result.wind_speed} m/s {degToCompass(result.wind_direction)}
        </span>
      </div>

      <div className="stats-row">
        <span className="stats-label">Stability</span>
        <span className="stats-value">Class {result.stability_class}</span>
      </div>

      {outerZone && (
        <div className="stats-row">
          <span className="stats-label">Outer radius</span>
          <span className="stats-value">{outerZone.radius_km} km</span>
        </div>
      )}

      <div className="stats-row" style={{ marginTop: 4, paddingTop: 4, borderTop: "1px solid var(--separator)" }}>
        <span className="stats-label" style={{ fontWeight: 600 }}>Est. Population</span>
        <span className="stats-value" style={{ color: "var(--danger)", fontWeight: 700 }}>
          {totalPopulation.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
