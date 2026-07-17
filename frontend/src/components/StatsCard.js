// StatsCard.js
// ─────────────────────────────────────────────────────────────────
// Floating glass-card displaying key simulation statistics.
// Shown over the map top-right corner when results are available.
// Adds collapse/expand toggle capabilities.
// ─────────────────────────────────────────────────────────────────

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const WIND_DIRS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

function degToCompass(deg) {
  const idx = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
  return WIND_DIRS[idx];
}

export default function StatsCard({ result }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Default state after a simulation completes: results panel visible/expanded
  useEffect(() => {
    if (result) {
      setIsCollapsed(false);
    }
  }, [result]);

  if (!result) return null;

  const outerZone = result.evacuation_zones?.[result.evacuation_zones.length - 1];
  const totalPopulation = result.evacuation_zones?.reduce(
    (sum, z) => sum + (z.population_estimate || 0), 0
  ) || 0;

  const toggleCollapse = () => {
    setIsCollapsed(prev => !prev);
  };

  return (
    <AnimatePresence mode="wait">
      {isCollapsed ? (
        <motion.div
          key="collapsed"
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.2 }}
          className="stats-card-collapsed glass-card-heavy fade-in"
          onClick={toggleCollapse}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleCollapse(); }}
          aria-label="Expand Simulation Results"
        >
          <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>📊 Results</span>
          <span className="collapsed-chevron">▲</span>
        </motion.div>
      ) : (
        <motion.div
          key="expanded"
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.2 }}
          className="stats-card glass-card fade-in"
        >
          <div className="stats-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontSize: "0.6875rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Simulation Results
            </div>
            <button
              type="button"
              className="stats-collapse-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsCollapsed(true);
              }}
              aria-label="Collapse simulation results"
            >
              ▼
            </button>
          </div>

          <div className="stats-rows-container">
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
