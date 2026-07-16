// SimulationForm.js
// ─────────────────────────────────────────────────────────────────
// Location picker + simulation parameter form.
// Features pill-shaped search with dropdown, parameter grid, and
// styled select for stability class.
// ─────────────────────────────────────────────────────────────────

import React, { useState, useMemo, useRef, useEffect } from "react";
import { DEFAULT_FORM, STABILITY_CLASSES } from "../utils/constants";

export default function SimulationForm({ locations, onSubmit, loading }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [searchText, setSearchText] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const searchRef = useRef(null);

  const [useLiveWeather, setUseLiveWeather] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherData, setWeatherData] = useState(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Fetch weather data from Open-Meteo
  const fetchWeather = async (latitude, longitude) => {
    if (!latitude || !longitude) return;
    setWeatherLoading(true);
    setWeatherData(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=wind_speed_10m,wind_direction_10m,temperature_2m&wind_speed_unit=ms`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.current) {
        const cur = data.current;
        const wInfo = {
          windSpeed: parseFloat(cur.wind_speed_10m.toFixed(1)),
          windDirection: Math.round(cur.wind_direction_10m),
          temp: Math.round(cur.temperature_2m),
        };
        setWeatherData(wInfo);
        setForm((f) => ({
          ...f,
          wind_speed: wInfo.windSpeed,
          wind_direction: wInfo.windDirection,
        }));
      }
    } catch (err) {
      console.error("Weather fetch failed:", err);
    } finally {
      setWeatherLoading(false);
    }
  };

  // Trigger weather fetch when coordinates change and live weather is active
  useEffect(() => {
    if (useLiveWeather) {
      const lat = selectedLocation ? selectedLocation.lat : parseFloat(form.lat);
      const lon = selectedLocation ? selectedLocation.lon : parseFloat(form.lon);
      if (!isNaN(lat) && !isNaN(lon)) {
        fetchWeather(lat, lon);
      }
    } else {
      setWeatherData(null);
    }
  }, [useLiveWeather, selectedLocation, form.lat, form.lon]);

  // Filter locations by search text
  const filtered = useMemo(() => {
    if (!searchText.trim()) return locations;
    const q = searchText.toLowerCase();
    return locations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.country.toLowerCase().includes(q) ||
        loc.id.toLowerCase().includes(q)
    );
  }, [locations, searchText]);

  const handleSelectLocation = (loc) => {
    setSelectedLocation(loc);
    setSearchText(loc.name);
    setShowDropdown(false);
    setForm((f) => ({
      ...f,
      location_id: loc.id,
      lat: loc.lat,
      lon: loc.lon,
    }));
  };

  const handleClearLocation = () => {
    setSelectedLocation(null);
    setSearchText("");
    setForm((f) => ({ ...f, location_id: "", lat: "", lon: "" }));
    setWeatherData(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Build params — use location_id if selected, otherwise lat/lon
    const params = {
      yield_kt: parseFloat(form.yield_kt),
      wind_speed: parseFloat(form.wind_speed),
      wind_direction: parseFloat(form.wind_direction),
      stability_class: form.stability_class,
    };
    if (selectedLocation) {
      params.location_id = selectedLocation.id;
    } else {
      params.lat = parseFloat(form.lat);
      params.lon = parseFloat(form.lon);
    }
    onSubmit(params);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Location Search */}
      <div className="search-wrapper" ref={searchRef}>
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search nuclear facility..."
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setShowDropdown(true);
            if (!e.target.value) handleClearLocation();
          }}
          onFocus={() => setShowDropdown(true)}
          autoComplete="off"
          id="location-search"
        />

        {showDropdown && filtered.length > 0 && (
          <div className="location-results glass-card-heavy">
            {filtered.map((loc) => (
              <div
                key={loc.id}
                className="location-item"
                onClick={() => handleSelectLocation(loc)}
                role="option"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSelectLocation(loc);
                }}
              >
                <div className="location-item-name">{loc.name}</div>
                <div className="location-item-meta">
                  {loc.country} · {loc.type} · {loc.capacity_mw > 0 ? `${loc.capacity_mw} MW` : "Decommissioned"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom lat/lon if no location selected */}
      {!selectedLocation && (
        <div className="param-grid" style={{ marginBottom: 16 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="lat">Latitude</label>
            <input
              id="lat"
              name="lat"
              type="number"
              step="any"
              className="form-input"
              placeholder="e.g. 28.61"
              value={form.lat}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="lon">Longitude</label>
            <input
              id="lon"
              name="lon"
              type="number"
              step="any"
              className="form-input"
              placeholder="e.g. 77.21"
              value={form.lon}
              onChange={handleChange}
            />
          </div>
        </div>
      )}

      {selectedLocation && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "8px 12px", borderRadius: "var(--radius-md)",
          background: "var(--accent-dim)", marginBottom: 16,
          fontSize: "0.8125rem"
        }}>
          <span>📍</span>
          <span style={{ flex: 1, fontWeight: 500 }}>{selectedLocation.name}</span>
          <button
            type="button"
            onClick={handleClearLocation}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--text-secondary)", fontSize: "1rem", padding: "0 4px"
            }}
            aria-label="Clear location"
          >
            ✕
          </button>
        </div>
      )}

      <div className="section-divider" />

      {/* Live Weather Toggle */}
      <div style={{
        display: "flex", flexDirection: "column", gap: 6,
        padding: "10px 14px", borderRadius: "var(--radius-md)",
        background: "var(--bg-primary)", marginBottom: 16,
        border: "1.5px solid var(--separator)"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={useLiveWeather}
              onChange={(e) => setUseLiveWeather(e.target.checked)}
              style={{ width: 16, height: 16, cursor: "pointer", accentColor: "var(--accent)" }}
              id="live-weather-toggle"
            />
            <span>🛰 Use Live Weather</span>
          </label>
          {weatherLoading && (
            <span className="skeleton-circle" style={{ width: 14, height: 14, borderRadius: "50%", display: "inline-block" }} />
          )}
        </div>

        {weatherData && (
          <div style={{
            fontSize: "0.75rem", color: "var(--accent)", fontWeight: 600,
            display: "flex", alignItems: "center", gap: 6, marginTop: 2
          }} className="fade-in">
            <span>🌡️ {weatherData.temp}°C</span>
            <span>·</span>
            <span>💨 {weatherData.windSpeed} m/s ({weatherData.windDirection}°)</span>
            <span style={{ fontSize: "0.6875rem", color: "var(--text-secondary)", fontWeight: 400 }}>
              (Open-Meteo API)
            </span>
          </div>
        )}

        {!weatherData && useLiveWeather && !weatherLoading && (
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            Select a location or input coordinates to fetch live weather.
          </div>
        )}
      </div>

      {/* Simulation Parameters */}
      <div className="param-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="yield_kt">Yield (kt)</label>
          <input
            id="yield_kt"
            name="yield_kt"
            type="number"
            step="any"
            min="0.1"
            max="10000"
            className="form-input"
            value={form.yield_kt}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="wind_speed">Wind Speed (m/s)</label>
          <input
            id="wind_speed"
            name="wind_speed"
            type="number"
            step="0.1"
            min="0.5"
            max="50"
            className="form-input"
            value={form.wind_speed}
            onChange={handleChange}
            disabled={useLiveWeather}
            style={useLiveWeather ? { opacity: 0.6, cursor: "not-allowed", background: "var(--bg-primary)" } : {}}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="wind_direction">Wind Dir (°)</label>
          <input
            id="wind_direction"
            name="wind_direction"
            type="number"
            step="1"
            min="0"
            max="360"
            className="form-input"
            value={form.wind_direction}
            onChange={handleChange}
            disabled={useLiveWeather}
            style={useLiveWeather ? { opacity: 0.6, cursor: "not-allowed", background: "var(--bg-primary)" } : {}}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="stability_class">Stability</label>
          <select
            id="stability_class"
            name="stability_class"
            className="form-select"
            value={form.stability_class}
            onChange={handleChange}
          >
            {STABILITY_CLASSES.map((sc) => (
              <option key={sc.value} value={sc.value}>
                {sc.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ height: 16 }} />

      <button
        type="submit"
        className="btn-primary btn-danger"
        disabled={loading}
        id="run-simulation-btn"
      >
        {loading ? (
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <span className="skeleton-circle" style={{ width: 16, height: 16, borderRadius: "50%" }} />
            Running Simulation...
          </span>
        ) : (
          "☢ Run Simulation"
        )}
      </button>
    </form>
  );
}
