// ActionButtons.js
// ─────────────────────────────────────────────────────────────────
// Floating circular action buttons over the map (bottom-right).
// iOS-style with glass background and press animations.
// ─────────────────────────────────────────────────────────────────

import React from "react";

export default function ActionButtons({
  showZones,
  onToggleZones,
  onResetView,
  hasResult,
  showHistorical,
  onToggleHistorical,
}) {
  return (
    <div className="fab-group">
      {/* Historical reference layer toggle */}
      <button
        className={`fab ${showHistorical ? "active" : ""}`}
        onClick={onToggleHistorical}
        title={showHistorical ? "Hide historical incidents" : "Show historical incidents"}
        aria-label="Toggle historical incidents overlay"
      >
        📜
      </button>

      {hasResult && (
        <button
          className={`fab ${showZones ? "active" : ""}`}
          onClick={onToggleZones}
          title={showZones ? "Hide evacuation zones" : "Show evacuation zones"}
          aria-label="Toggle evacuation zones"
        >
          {showZones ? "◉" : "◎"}
        </button>
      )}

      <button
        className="fab"
        onClick={onResetView}
        title="Reset map view"
        aria-label="Reset map view"
      >
        ⌖
      </button>
    </div>
  );
}
