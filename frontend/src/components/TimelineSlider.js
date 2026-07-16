// TimelineSlider.js
// ─────────────────────────────────────────────────────────────────
// Scrubbable timeline for switching between T+1, T+6, T+24 hr
// plume dispersion snapshots.
// ─────────────────────────────────────────────────────────────────

import React from "react";
import { TIME_STEPS } from "../utils/constants";

// Map slider value (0, 1, 2) → time step (1, 6, 24)
const LABELS = { 1: "T + 1 hour", 6: "T + 6 hours", 24: "T + 24 hours" };

export default function TimelineSlider({ currentTime, onTimeChange }) {
  const currentIndex = TIME_STEPS.indexOf(currentTime);

  const handleChange = (e) => {
    const idx = parseInt(e.target.value, 10);
    onTimeChange(TIME_STEPS[idx]);
  };

  return (
    <div className="timeline-container fade-in">
      <div className="timeline-label">
        <h4>Timeline</h4>
        <span className="timeline-badge">
          ⏱ {LABELS[currentTime] || `T + ${currentTime}hr`}
        </span>
      </div>

      <input
        type="range"
        className="timeline-slider"
        min="0"
        max={TIME_STEPS.length - 1}
        step="1"
        value={currentIndex >= 0 ? currentIndex : 0}
        onChange={handleChange}
        aria-label="Timeline scrubber"
      />

      <div className="timeline-steps">
        {TIME_STEPS.map((t) => (
          <button
            key={t}
            type="button"
            className={`timeline-step ${currentTime === t ? "active" : ""}`}
            onClick={() => onTimeChange(t)}
            style={{
              background: "none",
              border: "none",
              font: "inherit",
              padding: "2px 6px",
              cursor: "pointer",
            }}
          >
            {t === 1 ? "1 hr" : t === 6 ? "6 hr" : "24 hr"}
          </button>
        ))}
      </div>
    </div>
  );
}
