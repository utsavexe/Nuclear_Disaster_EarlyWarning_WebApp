# ☢ Nuclear Disaster Early-Warning Simulation

![Flask](https://img.shields.io/badge/Flask-3.0.3-000000?logo=flask&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

A physics-based nuclear disaster simulation tool that models Gaussian plume dispersion and blast-radius effects on an interactive map. Given a nuclear facility location, weapon yield, wind conditions, and atmospheric stability, the system computes ground-level radioactive fallout concentration at multiple time horizons (T+1, T+6, T+24 hours) and overlays the results — including graduated evacuation zones — on a clean, animated map interface designed for clarity under pressure.

The dispersion model implements the **Pasquill-Gifford** atmospheric stability framework with **Briggs** parameterisation for σ_y and σ_z, while blast radii follow the **Glasstone & Dolan** cube-root scaling law. These are standard, peer-reviewed models used in atmospheric science and nuclear effects estimation — not random point generation.

---

## Architecture

```mermaid
graph LR
    subgraph Frontend ["React Frontend (:3000)"]
        A["SimulationForm"] --> B["useSimulation Hook"]
        B -->|POST /simulate| API
        B -->|GET /locations| API
        C["MapView<br/>CartoDB + Leaflet"] --- D["GroundZeroMarker"]
        C --- E["Evacuation Rings"]
        C --- F["Plume Overlay"]
        G["BottomSheet"] --- A
        G --- H["TimelineSlider"]
        I["StatsCard"] --- C
        J["Legend"] --- C
    end

    subgraph Backend ["Flask Backend (:5000)"]
        API["Flask API"] --> K["simulation.py<br/>Pasquill-Gifford Plume<br/>Glasstone & Dolan Blast"]
        API --> L["locations.py<br/>15 Nuclear Facilities"]
    end

    API -->|GeoJSON + Zones| B
```

### Key Components

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend API** | Flask + flask-cors | `/simulate` (POST) and `/locations` (GET) endpoints with input validation |
| **Simulation Engine** | Pure Python (math) | Pasquill-Gifford plume dispersion + Glasstone & Dolan blast scaling |
| **Map Rendering** | React-Leaflet + CartoDB | Clean basemap tiles, animated evacuation rings, plume point overlay |
| **UI Framework** | React 18 + Framer Motion | iOS Maps-inspired bottom sheet, glass morphism panels, spring-physics animations |
| **Styling** | Vanilla CSS custom properties | Full design system with dark/light mode, responsive layout |

---

## Features

- **Physics-based simulation** — Gaussian plume with Pasquill stability classes (A–F), not random data
- **Blast radius modeling** — Glasstone & Dolan cube-root scaling for severe/moderate/light damage zones
- **Time dimension** — Scrub between T+1hr, T+6hr, and T+24hr plume evolution
- **15 seeded nuclear facilities** — Pre-loaded coordinates for worldwide sites (Kudankulam, Chernobyl, Fukushima, etc.)
- **Animated evacuation rings** — Expanding circles with staggered ease-out animation and distance labels
- **Premium map design** — CartoDB Positron/Dark Matter tiles, pulsing ground-zero marker, color-coded hazard overlay
- **iOS Maps-inspired UI** — Frosted-glass bottom sheet with drag gestures, floating stat cards, pill-shaped search
- **Dark mode** — Automatic system preference detection with matching map tiles and UI chrome
- **Responsive** — Bottom sheet on mobile, floating sidebar on desktop
- **Input validation** — Structured error responses with per-field messages

---

## Local Setup

### Prerequisites
- Python 3.10+
- Node.js 16+
- npm 8+

### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows PowerShell
# source venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Start the API server
python app.py
# → Running on http://0.0.0.0:5000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
# → Opens http://localhost:3000
```

The frontend proxies API requests to `http://localhost:5000` via the `proxy` field in `package.json`.

### Environment Variables (Optional)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Backend port |
| `FLASK_DEBUG` | `false` | Enable Flask debug mode |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins |
| `REACT_APP_API_URL` | `""` (proxy) | Backend URL for production builds |

---

## Usage

1. **Select a location** — Search for a nuclear facility or enter custom lat/lon coordinates
2. **Set parameters** — Yield (kilotons), wind speed, wind direction, atmospheric stability class
3. **Run simulation** — The map flies to the target area and renders:
   - 🔴 Pulsing ground zero marker
   - 🟡🟠🔴 Animated evacuation zone rings with distance labels
   - Color-coded plume dispersion points
4. **Scrub the timeline** — Slide between T+1hr, T+6hr, and T+24hr to see plume evolution
5. **Toggle zones** — Use the floating button to show/hide evacuation rings

---

## ⚠ Disclaimer

> **This is a simulation and modeling tool for educational and planning purposes only.** The dispersion and blast models are simplified implementations of established atmospheric science formulas. They do not account for terrain, precipitation, building shielding, real-time weather, or the full complexity of nuclear detonation physics. **Do not use this tool as authoritative emergency planning data.** For real emergency preparedness, consult official sources such as IAEA guidelines, national emergency management agencies, and certified nuclear safety experts.

---

## Roadmap

- [ ] **Real weather API integration** — Pull live wind speed/direction from OpenWeather or ECMWF
- [ ] **Terrain-aware dispersion** — Account for elevation and obstacles in plume modeling
- [ ] **Population exposure estimation** — Overlay census/population density data for casualty projections
- [ ] **Multi-source scenarios** — Model simultaneous incidents at multiple facilities
- [ ] **Export & reporting** — PDF/image export of simulation results for briefing documents
- [ ] **Cloud deployment** — Production hosting with Render/Vercel and production-grade CORS/auth
- [ ] **Historical scenario replay** — Pre-configured Chernobyl, Fukushima scenarios with known parameters

---

## License

MIT
