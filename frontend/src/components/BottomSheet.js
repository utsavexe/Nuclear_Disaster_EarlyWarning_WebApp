// BottomSheet.js
// ─────────────────────────────────────────────────────────────────
// Nuclear Simulation input panel.
// - Collapsible to a top-left pill ("☢ Settings ▲").
// - Expanded to a glass card panel.
// - Unified, responsive component for all screen sizes.
// ─────────────────────────────────────────────────────────────────

import React, { useState } from "react";

export default function BottomSheet({ children, title, subtitle }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Collapsed layout (Pill view)
  if (isCollapsed) {
    return (
      <div
        className="bottom-sheet-collapsed glass-card-heavy fade-in"
        onClick={() => setIsCollapsed(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsCollapsed(false); }}
        aria-label="Expand Nuclear Simulation settings"
      >
        <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>☢ Settings</span>
        <span className="collapsed-chevron">▲</span>
      </div>
    );
  }

  // Expanded layout (Panel view)
  return (
    <div className="bottom-sheet glass-card-heavy fade-in">
      <div className="sheet-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>
            <span>☢</span> {title || "Nuclear Simulation"}
          </h2>
          <button
            type="button"
            className="panel-header-toggle-btn"
            onClick={() => setIsCollapsed(true)}
            aria-label="Collapse panel"
          >
            ▼
          </button>
        </div>
        {subtitle && (
          <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}
