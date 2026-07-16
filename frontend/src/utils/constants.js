// constants.js
// ─────────────────────────────────────────────────────────────────
// Shared constants for the frontend application.
// ─────────────────────────────────────────────────────────────────

// API base URL — uses proxy in dev, override with env var in prod
export const API_BASE = process.env.REACT_APP_API_URL || "";

// Map tile layers
export const TILE_LAYERS = {
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
  },
};

// Zone colors (matched to CSS custom properties)
export const ZONE_COLORS = {
  severe:   { fill: "#ff2d55", stroke: "#ff2d55", label: "Severe Damage" },
  moderate: { fill: "#ff9500", stroke: "#ff9500", label: "Moderate Damage" },
  light:    { fill: "#ffcc00", stroke: "#ffcc00", label: "Light Damage" },
};

// Plume hazard colors
export const HAZARD_COLORS = {
  high:    "#ff2d55",
  medium:  "#ff9500",
  low:     "#ffcc00",
  minimal: "#34c759",
};

// Pasquill stability classes
export const STABILITY_CLASSES = [
  { value: "A", label: "A — Very Unstable" },
  { value: "B", label: "B — Unstable" },
  { value: "C", label: "C — Slightly Unstable" },
  { value: "D", label: "D — Neutral" },
  { value: "E", label: "E — Slightly Stable" },
  { value: "F", label: "F — Stable" },
];

// Time steps (hours)
export const TIME_STEPS = [1, 6, 24];

// Default map center (world view)
export const DEFAULT_CENTER = [20, 0];
export const DEFAULT_ZOOM = 3;

// Default form values
export const DEFAULT_FORM = {
  location_id: "",
  lat: "",
  lon: "",
  yield_kt: 20,
  wind_speed: 5,
  wind_direction: 270,
  stability_class: "D",
};
