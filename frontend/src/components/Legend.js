// Legend.js
// ─────────────────────────────────────────────────────────────────
// Floating glass-card legend overlay on the map (desktop only).
// On mobile, the legend is rendered inline inside the bottom sheet.
// ─────────────────────────────────────────────────────────────────

import React from "react";
import { HAZARD_COLORS } from "../utils/constants";

const ITEMS = [
  { color: HAZARD_COLORS.high,    label: "High hazard" },
  { color: HAZARD_COLORS.medium,  label: "Medium hazard" },
  { color: HAZARD_COLORS.low,     label: "Low hazard" },
  { color: HAZARD_COLORS.minimal, label: "Minimal" },
];

export function Legend() {
  return (
    <div className="legend-card glass-card fade-in">
      <div className="legend-title">Hazard Level</div>
      {ITEMS.map((item) => (
        <div className="legend-item" key={item.label}>
          <div
            className="legend-dot"
            style={{ background: item.color }}
          />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Inline version for the bottom sheet on mobile */
export function InlineLegend() {
  return (
    <div className="inline-legend">
      {ITEMS.map((item) => (
        <div className="inline-legend-item" key={item.label}>
          <div
            className="legend-dot"
            style={{
              background: item.color,
              width: 8,
              height: 8,
            }}
          />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
