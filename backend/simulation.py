# simulation.py
# ─────────────────────────────────────────────────────────────────────
# Nuclear Disaster Simulation Engine
#
# Two models are combined:
#
# 1. BLAST RADIUS — Glasstone & Dolan, "The Effects of Nuclear Weapons"
#    (3rd ed., 1977), Ch. 3.  Scaled distance: R = Y^(1/3) × K
#    where Y = yield in kilotons, K = scaling constant per damage zone.
#    Overpressure zones (Table 3.07):
#      Severe (>20 psi):  K ≈ 0.28 km/kt^(1/3)
#      Moderate (5–20 psi): K ≈ 0.7  km/kt^(1/3)
#      Light (1–5 psi):   K ≈ 1.5  km/kt^(1/3)
#
# 2. GAUSSIAN PLUME DISPERSION — Pasquill-Gifford model as described
#    in Turner, D.B., "Workbook of Atmospheric Dispersion Estimates"
#    (EPA, 1970).  Uses Pasquill stability classes A–F with the
#    Briggs parameterisation for σ_y(x) and σ_z(x).
#    Ground-level concentration:
#      C(x,y,0) = Q / (π × u × σ_y × σ_z)
#                 × exp(−y² / (2σ_y²))
#                 × exp(−H² / (2σ_z²))
#    Plume travel distance at time t: x_max = u × t
# ─────────────────────────────────────────────────────────────────────

import math

# ─── Pasquill-Gifford dispersion coefficients (Briggs urban) ───────
# σ_y(x) = a × x × (1 + b × x)^(−0.5)
# σ_z(x) = c × x × (1 + d × x)^(−0.5)
# Coefficients per stability class (x in metres).
# Source: Briggs, G.A. (1973), "Diffusion Estimation for Small Emissions"

PG_COEFFICIENTS = {
    "A": {"a": 0.22, "b": 0.0001, "c": 0.20, "d": 0.0},
    "B": {"a": 0.16, "b": 0.0001, "c": 0.12, "d": 0.0},
    "C": {"a": 0.11, "b": 0.0001, "c": 0.08, "d": 0.0002},
    "D": {"a": 0.08, "b": 0.0001, "c": 0.06, "d": 0.0015},
    "E": {"a": 0.06, "b": 0.0001, "c": 0.03, "d": 0.0003},
    "F": {"a": 0.04, "b": 0.0001, "c": 0.016, "d": 0.0003},
}

# ─── Glasstone & Dolan blast zone scaling (km per kt^(1/3)) ───────
BLAST_ZONES = [
    {"label": "Severe Damage",   "desc": "Total destruction, >20 psi overpressure",  "K": 0.28, "color": "#ff2d55"},
    {"label": "Moderate Damage",  "desc": "Significant structural damage, 5-20 psi", "K": 0.70, "color": "#ff9500"},
    {"label": "Light Damage",    "desc": "Window breakage, minor damage, 1-5 psi",   "K": 1.50, "color": "#ffcc00"},
]

# Plume time steps to compute (hours after detonation)
TIME_STEPS = [1, 6, 24]

# Degree-to-metre conversion constants
METERS_PER_DEG_LAT = 111_320.0


def _meters_per_deg_lon(lat_deg: float) -> float:
    """Approximate metres per degree of longitude at a given latitude."""
    return 40_075_000.0 * math.cos(math.radians(lat_deg)) / 360.0


def _sigma_y(x: float, cls: str) -> float:
    """Crosswind dispersion coefficient σ_y (metres) at downwind distance x."""
    c = PG_COEFFICIENTS[cls]
    return c["a"] * x * (1.0 + c["b"] * x) ** (-0.5)


def _sigma_z(x: float, cls: str) -> float:
    """Vertical dispersion coefficient σ_z (metres) at downwind distance x."""
    c = PG_COEFFICIENTS[cls]
    return c["c"] * x * (1.0 + c["d"] * x) ** (-0.5)


def compute_blast_zones(yield_kt: float, population_density: float = 150.0):
    """
    Compute evacuation / blast zone radii using the Glasstone & Dolan
    cube-root scaling law:  R (km) = Y^(1/3) × K
    Also estimates the population affected within each concentric zone.
    """
    cube_root = yield_kt ** (1.0 / 3.0)
    zones = []
    prev_radius_km = 0.0
    for z in BLAST_ZONES:
        radius_km = round(cube_root * z["K"], 2)
        # Non-overlapping concentric circle area: Area = pi * (R_current^2 - R_prev^2)
        area_km2 = math.pi * (radius_km ** 2 - prev_radius_km ** 2)
        pop_est = int(round(area_km2 * population_density))

        # Round to 2-3 significant digits for readability
        if pop_est >= 100_000:
            pop_est = int(round(pop_est / 1000.0) * 1000)
        elif pop_est >= 1000:
            pop_est = int(round(pop_est / 100.0) * 100)
        elif pop_est >= 100:
            pop_est = int(round(pop_est / 10.0) * 10)

        zones.append({
            "label": z["label"],
            "description": z["desc"],
            "radius_km": radius_km,
            "radius_m": round(radius_km * 1000, 0),
            "color": z["color"],
            "population_estimate": pop_est,
        })
        prev_radius_km = radius_km
    return zones


def _generate_circle_geojson(lat0: float, lon0: float, radius_m: float,
                              num_points: int = 64) -> dict:
    """Generate a GeoJSON Polygon approximating a circle on the Earth's surface."""
    coords = []
    m_per_deg_lon = _meters_per_deg_lon(lat0)
    for i in range(num_points + 1):
        angle = 2.0 * math.pi * i / num_points
        dlat = (radius_m * math.cos(angle)) / METERS_PER_DEG_LAT
        dlon = (radius_m * math.sin(angle)) / m_per_deg_lon
        coords.append([round(lon0 + dlon, 6), round(lat0 + dlat, 6)])
    return {
        "type": "Feature",
        "geometry": {"type": "Polygon", "coordinates": [coords]},
    }


def compute_plume(wind_speed: float, wind_direction_deg: float,
                  yield_kt: float, stability_class: str,
                  lat0: float, lon0: float) -> dict:
    """
    Compute Gaussian plume dispersion at multiple time steps.

    The plume models radioactive fallout carried downwind.  Emission rate Q
    is scaled from yield (a 20 kt weapon releases roughly 3.7 × 10^18 Bq of
    Cs-137; we normalise to a relative concentration 0–1 for visualisation).

    Returns a dict keyed by time step (hours) → GeoJSON FeatureCollection.
    """
    # Convert meteorological wind direction (0=N, 90=E, 180=S, 270=W)
    # to mathematical polar angle (0=East, 90=North, 180=West, 270=South)
    # where the plume travels downwind.
    # Wind from North (0 deg) -> travels South (270 deg math angle)
    # Wind from West (270 deg) -> travels East (0 deg math angle)
    math_angle = (270.0 - wind_direction_deg) % 360.0
    theta = math.radians(math_angle)
    m_per_deg_lon = _meters_per_deg_lon(lat0)

    # Normalised emission rate — scaled to produce visible concentrations.
    # A nuclear detonation releases ~10^18 Bq; we use a large Q so the
    # Gaussian formula produces concentrations in a workable range,
    # then normalise to 0–1 for visualisation.
    Q = yield_kt * 5000.0

    # Effective release height for fallout modelling.  Unlike a smokestack,
    # nuclear fallout particles descend from the mushroom cloud; the
    # "effective height" for ground-level concentration is relatively low.
    # We use a modest value that decreases the exp(-H²/2σ_z²) penalty.
    H = 20.0 + yield_kt * 0.5
    if H > 200.0:
        H = 200.0

    u = max(0.5, wind_speed)  # prevent division by zero

    plume_data = {}

    for t_hr in TIME_STEPS:
        raw_points = []
        t_sec = t_hr * 3600.0
        x_max = u * t_sec  # max downwind travel (metres)

        # Cap grid to 200 km to keep response size reasonable
        x_max = min(x_max, 200_000.0)

        # Adaptive grid resolution based on extent
        num_x = min(50, max(20, int(x_max / 500)))
        x_step = x_max / num_x

        # ── Pass 1: compute raw concentrations ──
        for xi in range(1, num_x + 1):
            x = xi * x_step
            if x < 50:
                continue

            sy = _sigma_y(x, stability_class)
            sz = _sigma_z(x, stability_class)
            if sy <= 0 or sz <= 0:
                continue

            # Crosswind extent: ±3σ_y covers 99.7% of the plume
            y_extent = 3.0 * sy
            num_y = min(25, max(7, int(y_extent / 200)))
            y_step_size = (2.0 * y_extent) / num_y

            for yi in range(num_y + 1):
                y = -y_extent + yi * y_step_size

                # Ground-level Gaussian plume formula (z = 0):
                # C = Q / (π × u × σ_y × σ_z)
                #     × exp(-y²/(2σ_y²)) × exp(-H²/(2σ_z²))
                denom = math.pi * u * sy * sz
                exp_y = math.exp(-(y * y) / (2.0 * sy * sy))
                exp_z = math.exp(-(H * H) / (2.0 * sz * sz))
                C = (Q / denom) * exp_y * exp_z

                if C > 1e-12:
                    raw_points.append((x, y, C))

        # ── Pass 2: normalise against peak and build GeoJSON features ──
        features = []
        if raw_points:
            C_peak = max(pt[2] for pt in raw_points)
            if C_peak <= 0:
                C_peak = 1.0

            for (x, y, C) in raw_points:
                C_norm = min(1.0, C / C_peak)
                if C_norm < 0.02:
                    continue  # below visibility threshold

                # Classify hazard level
                if C_norm > 0.6:
                    hazard = "high"
                elif C_norm > 0.25:
                    hazard = "medium"
                elif C_norm > 0.08:
                    hazard = "low"
                else:
                    hazard = "minimal"

                # Rotate from plume coordinates to geographic
                dx = x * math.cos(theta) - y * math.sin(theta)
                dy = x * math.sin(theta) + y * math.cos(theta)

                lat = lat0 + (dy / METERS_PER_DEG_LAT)
                lon = lon0 + (dx / m_per_deg_lon)

                features.append({
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [round(lon, 6), round(lat, 6)],
                    },
                    "properties": {
                        "concentration": round(C_norm, 4),
                        "hazard": hazard,
                        "distance_km": round(x / 1000.0, 2),
                    },
                })

        plume_data[str(t_hr)] = {
            "type": "FeatureCollection",
            "features": features,
        }

    return plume_data


def run_simulation(location_id: str | None, lat: float, lon: float,
                   yield_kt: float, wind_speed: float,
                   wind_direction: float, stability_class: str,
                   location_name: str = "Custom Location",
                   population_density: float = 150.0) -> dict:
    """
    Full simulation entry point.  Computes blast zones and plume dispersion,
    returns the complete response payload.
    """
    # Blast / evacuation zones
    zones = compute_blast_zones(yield_kt, population_density)
    evacuation_zones = []
    for z in zones:
        geojson = _generate_circle_geojson(lat, lon, z["radius_m"])
        evacuation_zones.append({
            "label": z["label"],
            "description": z["description"],
            "radius_km": z["radius_km"],
            "color": z["color"],
            "population_estimate": z["population_estimate"],
            "geojson": geojson,
        })

    # Plume dispersion at T+1, T+6, T+24 hours
    plume = compute_plume(
        wind_speed=wind_speed,
        wind_direction_deg=wind_direction,
        yield_kt=yield_kt,
        stability_class=stability_class,
        lat0=lat,
        lon0=lon,
    )

    # Compute the overall bounding box for the frontend to fly-to
    all_lats = [lat]
    all_lons = [lon]
    # Include the outermost evacuation ring
    if evacuation_zones:
        outer_r = evacuation_zones[-1]["radius_km"]
        all_lats.extend([lat - outer_r / 111.32, lat + outer_r / 111.32])
        all_lons.extend([
            lon - outer_r / (_meters_per_deg_lon(lat) / 1000.0),
            lon + outer_r / (_meters_per_deg_lon(lat) / 1000.0),
        ])
    # Include the T+24hr plume extent
    plume_24 = plume.get("24", {}).get("features", [])
    for f in plume_24:
        c = f["geometry"]["coordinates"]
        all_lons.append(c[0])
        all_lats.append(c[1])

    bounds = {
        "south": round(min(all_lats) - 0.05, 4),
        "north": round(max(all_lats) + 0.05, 4),
        "west": round(min(all_lons) - 0.05, 4),
        "east": round(max(all_lons) + 0.05, 4),
    }

    return {
        "source": {
            "lat": lat,
            "lon": lon,
            "name": location_name,
        },
        "yield_kt": yield_kt,
        "wind_speed": wind_speed,
        "wind_direction": wind_direction,
        "stability_class": stability_class,
        "population_density": population_density,
        "evacuation_zones": evacuation_zones,
        "plume": plume,
        "bounds": bounds,
        "time_steps": TIME_STEPS,
    }
