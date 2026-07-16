// App.js
// ─────────────────────────────────────────────────────────────────
// Root application component.
// Ties together the map, bottom sheet, simulation form, timeline,
// stats overlay, legend, and floating action buttons.
// ─────────────────────────────────────────────────────────────────

import React, { useState, useCallback, useEffect } from "react";
import MapView from "./MapView";
import BottomSheet from "./components/BottomSheet";
import SimulationForm from "./components/SimulationForm";
import TimelineSlider from "./components/TimelineSlider";
import { Legend, InlineLegend } from "./components/Legend";
import StatsCard from "./components/StatsCard";
import ActionButtons from "./components/ActionButtons";
import LoadingSkeleton from "./components/LoadingSkeleton";
import useSimulation from "./hooks/useSimulation";
import useTheme from "./hooks/useTheme";
import { TIME_STEPS } from "./utils/constants";

export default function App() {
  const { isDark } = useTheme();
  const { locations, result, loading, error, runSimulation, clearResult } =
    useSimulation();

  const [currentTime, setCurrentTime] = useState(TIME_STEPS[0]);
  const [showZones, setShowZones] = useState(true);
  const [errorVisible, setErrorVisible] = useState(false);

  // Scenario Comparison States
  const [savedScenarios, setSavedScenarios] = useState([]);
  const [compareScenarioId, setCompareScenarioId] = useState("");
  
  // Historical Reference States
  const [showHistorical, setShowHistorical] = useState(false);

  // Drag sheet state for mobile map coordination
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);

  // Track error display
  useEffect(() => {
    if (error) {
      setErrorVisible(true);
      const t = setTimeout(() => setErrorVisible(false), 5000);
      return () => clearTimeout(t);
    }
  }, [error]);

  const handleSubmit = useCallback(
    (params) => {
      setCurrentTime(TIME_STEPS[0]);
      setShowZones(true);
      runSimulation(params);
    },
    [runSimulation]
  );

  const handleResetView = useCallback(() => {
    clearResult();
    setCompareScenarioId("");
  }, [clearResult]);

  // Scenario saving
  const handleSaveScenario = useCallback(() => {
    if (!result) return;
    const name = prompt(
      "Enter a name for this scenario:",
      `${result.source.name} - ${result.yield_kt}kt`
    );
    if (!name) return;
    
    setSavedScenarios((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name,
        data: result,
      },
    ]);
  }, [result]);

  // Selected comparison scenario
  const compareResult = savedScenarios.find((s) => s.id === compareScenarioId)?.data || null;

  // Generate Printable PDF Report
  const handleGenerateReport = useCallback(() => {
    if (!result) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const totalPopulation = result.evacuation_zones?.reduce(
      (sum, z) => sum + (z.population_estimate || 0), 0
    ) || 0;

    const zonesHtml = result.evacuation_zones.map(z => `
      <tr style="border-bottom: 1px solid #e5e5ea;">
        <td style="padding: 10px 8px; font-weight: 600; color: ${z.color};">${z.label}</td>
        <td style="padding: 10px 8px; font-weight: 600;">${z.radius_km} km</td>
        <td style="padding: 10px 8px;">${z.population_estimate.toLocaleString()} people</td>
        <td style="padding: 10px 8px; color: #8e8e93; font-size: 0.8125rem;">${z.description}</td>
      </tr>
    `).join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Nuclear Dispersion Simulation Report — ${result.source.name}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #1c1c1e;
              margin: 40px;
              line-height: 1.5;
            }
            .header {
              border-bottom: 3px solid #ff2d55;
              padding-bottom: 12px;
              margin-bottom: 24px;
            }
            .title {
              font-size: 24px;
              font-weight: 800;
              color: #ff2d55;
              margin: 0;
            }
            .subtitle {
              font-size: 13px;
              color: #8e8e93;
              margin: 4px 0 0;
            }
            .section {
              margin-bottom: 24px;
            }
            .section-title {
              font-size: 14px;
              font-weight: 700;
              border-bottom: 1px solid #e5e5ea;
              padding-bottom: 6px;
              margin-bottom: 12px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              color: #8e8e93;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 16px;
              margin-bottom: 16px;
            }
            .card {
              background: #f2f2f7;
              padding: 12px 16px;
              border-radius: 8px;
            }
            .card-label {
              font-size: 10px;
              text-transform: uppercase;
              color: #8e8e93;
              font-weight: 600;
              letter-spacing: 0.03em;
            }
            .card-value {
              font-size: 18px;
              font-weight: 700;
              margin-top: 4px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 8px;
            }
            th {
              text-align: left;
              padding: 8px;
              background: #f2f2f7;
              font-size: 11px;
              text-transform: uppercase;
              color: #8e8e93;
              font-weight: 600;
            }
            .disclaimer {
              background: #ffcc0012;
              border: 1px solid #ffcc00;
              border-radius: 8px;
              padding: 16px;
              margin-top: 40px;
              font-size: 11px;
              color: #5c5c5e;
            }
            @media print {
              body { margin: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">☢ NUCLEAR EXPLOSION DISPERSION REPORT</h1>
            <div class="subtitle">Generated on ${new Date().toLocaleString()} · Early-Warning Response Team</div>
          </div>

          <div class="section">
            <h2 class="section-title">Incident Center Details</h2>
            <div class="grid">
              <div class="card">
                <div class="card-label">Target Location</div>
                <div class="card-value">${result.source.name}</div>
                <div style="font-size: 11px; color: #8e8e93; margin-top: 4px;">
                  Coordinates: ${result.source.lat.toFixed(4)}°N, ${result.source.lon.toFixed(4)}°E
                </div>
              </div>
              <div class="card">
                <div class="card-label">Weapon Yield</div>
                <div class="card-value">${result.yield_kt.toLocaleString()} Kilotons (kt)</div>
                <div style="font-size: 11px; color: #8e8e93; margin-top: 4px;">
                  Estimated overpressure blast propagation model
                </div>
              </div>
            </div>
          </div>

          <div class="section">
            <h2 class="section-title">Atmospheric & Wind Conditions</h2>
            <div class="grid" style="grid-template-columns: repeat(3, 1fr);">
              <div class="card">
                <div class="card-label">Wind Speed</div>
                <div class="card-value">${result.wind_speed} m/s</div>
              </div>
              <div class="card">
                <div class="card-label">Wind Direction</div>
                <div class="card-value">${result.wind_direction}°</div>
              </div>
              <div class="card">
                <div class="card-label">Pasquill Stability</div>
                <div class="card-value">Class ${result.stability_class}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <h2 class="section-title">Evacuation & Blast Radius Summary</h2>
            <table>
              <thead>
                <tr>
                  <th style="padding: 8px;">Zone Label</th>
                  <th style="padding: 8px;">Radius</th>
                  <th style="padding: 8px;">Est. Population Affected</th>
                  <th style="padding: 8px;">Description</th>
                </tr>
              </thead>
              <tbody>
                ${zonesHtml}
              </tbody>
            </table>
            <div style="margin-top: 16px; font-weight: 700; text-align: right; font-size: 16px;">
              Total Affected Population: <span style="color: #ff2d55;">${totalPopulation.toLocaleString()}</span>
            </div>
          </div>

          <div class="disclaimer">
            <strong>⚠ IMPORTANT ADVISORY:</strong> This document represents a computed physical simulation. It serves as an early-warning guide for disaster response and evacuation preparedness. It does not account for complex microclimatic anomalies, rainfall scavenging, or topography. Evacuate immediately according to national safety protocols.
          </div>

          <div style="margin-top: 30px;" class="no-print">
            <button onclick="window.print()" style="padding: 12px 24px; font-weight: 600; background: #ff2d55; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
              Print / Save PDF
            </button>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  }, [result]);

  return (
    <div className="app-container">
      {/* Full-screen map */}
      <MapView
        result={result}
        currentTime={currentTime}
        showZones={showZones}
        compareResult={compareResult}
        showHistorical={showHistorical}
        isDark={isDark}
        isDraggingSheet={isDraggingSheet}
      />

      {/* Screen Reader Alternative for Accessibility */}
      {result && (
        <div className="sr-only" aria-live="polite">
          Active Nuclear Simulation at {result.source.name}.
          Yield is {result.yield_kt} kt.
          Wind is blowing at {result.wind_speed} m/s from {result.wind_direction} degrees.
          Atmospheric stability class is {result.stability_class}.
          Affected zones:
          {result.evacuation_zones?.map((z) => (
            ` ${z.label} radius is ${z.radius_km} kilometers, estimating ${z.population_estimate} affected residents.`
          )).join("")}
        </div>
      )}

      {/* Error toast */}
      {errorVisible && error && (
        <div
          className="error-toast"
          role="alert"
          onClick={() => setErrorVisible(false)}
          style={{ cursor: "pointer" }}
        >
          <span>⚠ {error}</span>
          <span style={{ marginLeft: 12, opacity: 0.6, fontSize: "0.75rem", whiteSpace: "nowrap" }}>
            (Click to dismiss)
          </span>
        </div>
      )}

      {/* Stats overlay (top-right) */}
      {result && <StatsCard result={result} />}

      {/* Legend overlay (bottom-right on desktop) */}
      {result && <Legend />}

      {/* Floating action buttons */}
      <ActionButtons
        showZones={showZones}
        onToggleZones={() => setShowZones((v) => !v)}
        onResetView={handleResetView}
        hasResult={!!result}
        showHistorical={showHistorical}
        onToggleHistorical={() => setShowHistorical((v) => !v)}
      />

      {/* Bottom sheet / sidebar panel */}
      <BottomSheet
        title="Nuclear Simulation"
        subtitle="Gaussian plume dispersion & blast radius modeling"
        onDragStart={() => setIsDraggingSheet(true)}
        onDragEnd={() => setIsDraggingSheet(false)}
      >
        <SimulationForm
          locations={locations}
          onSubmit={handleSubmit}
          loading={loading}
        />

        {/* Loading skeleton */}
        {loading && <LoadingSkeleton />}

        {/* Results section */}
        {result && !loading && (
          <div className="fade-in">
            {/* Timeline */}
            <TimelineSlider
              currentTime={currentTime}
              onTimeChange={setCurrentTime}
            />

            {/* Evacuation zone tags & population details */}
            <div style={{ marginTop: 16 }}>
              <h4 className="text-secondary text-xs" style={{ textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>
                Evacuation & Population Impact
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.evacuation_zones?.map((zone) => (
                  <div key={zone.label} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 14px", borderRadius: "var(--radius-md)",
                    border: `1px solid ${zone.color}30`, background: `${zone.color}08`
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: zone.color }} />
                      <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-primary)" }}>{zone.label}</span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--text-primary)" }}>
                        {zone.radius_km} km
                      </div>
                      <div style={{ fontSize: "0.6875rem", color: "var(--text-secondary)", marginTop: 1 }}>
                        ~{zone.population_estimate?.toLocaleString() || "0"} people
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scenario Actions */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="btn-primary result-action-btn"
                style={{ background: "var(--accent)", color: "#fff" }}
                onClick={handleGenerateReport}
                aria-label="Generate simulation PDF report"
              >
                📋 Generate Report
              </button>
              <button
                type="button"
                className="btn-primary result-action-btn"
                style={{ background: "var(--bg-tertiary)", color: "var(--text-primary)" }}
                onClick={handleSaveScenario}
                aria-label="Save current simulation scenario"
              >
                💾 Save Scenario
              </button>
            </div>

            {/* Comparison Dropdown */}
            {savedScenarios.length > 0 && (
              <div style={{ marginTop: 16, borderTop: "1px solid var(--separator)", paddingTop: 16 }}>
                <label className="form-label" htmlFor="compare-scenario" style={{ marginBottom: 6, display: "block" }}>
                  Compare with Reference Scenario
                </label>
                <select
                  id="compare-scenario"
                  className="form-select"
                  value={compareScenarioId}
                  onChange={(e) => setCompareScenarioId(e.target.value)}
                  aria-label="Select saved scenario to compare on map"
                >
                  <option value="">-- No Comparison --</option>
                  {savedScenarios.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Inline legend (mobile) */}
            <InlineLegend />
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
