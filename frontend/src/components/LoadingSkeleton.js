// LoadingSkeleton.js
// ─────────────────────────────────────────────────────────────────
// Shimmer loading skeleton shown while the simulation is in flight.
// ─────────────────────────────────────────────────────────────────

import React, { useState, useEffect } from "react";

export default function LoadingSkeleton() {
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWarning(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fade-in" style={{ padding: "8px 0" }}>
      {showWarning && (
        <div style={{
          background: "var(--accent-dim)",
          color: "var(--accent)",
          padding: "10px 14px",
          borderRadius: "var(--radius-md)",
          fontSize: "0.75rem",
          fontWeight: 600,
          marginBottom: 12,
          lineHeight: 1.4,
          border: "1px solid var(--glass-border)",
          boxShadow: "var(--shadow-sm)"
        }} className="fade-in">
          ⏳ Waking up the simulation server. This can take up to a minute on first load...
        </div>
      )}
      <div className="skeleton skeleton-text" style={{ width: "70%" }} />
      <div className="skeleton skeleton-text short" />
      <div style={{ height: 8 }} />
      <div className="skeleton skeleton-block" />
      <div style={{ height: 12 }} />
      <div className="skeleton skeleton-text medium" />
      <div className="skeleton skeleton-text" style={{ width: "55%" }} />
      <div style={{ height: 8 }} />
      <div style={{ display: "flex", gap: 8 }}>
        <div className="skeleton skeleton-circle" />
        <div style={{ flex: 1 }}>
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-text short" />
        </div>
      </div>
    </div>
  );
}
