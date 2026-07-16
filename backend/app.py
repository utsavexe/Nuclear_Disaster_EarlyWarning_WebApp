# app.py
# ─────────────────────────────────────────────────────────────────────
# Nuclear Disaster Early-Warning Simulation — Flask API
# ─────────────────────────────────────────────────────────────────────

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from simulation import run_simulation
from locations import get_locations_list, find_location

app = Flask(__name__)

# ─── CORS configuration ────────────────────────────────────────────
# In development, allow the React dev server.  In production, set
# CORS_ORIGINS env var to restrict (e.g. "https://yourdomain.com").
cors_origins = os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",")
CORS(app, origins=cors_origins)

# ─── Valid ranges for input parameters ─────────────────────────────
VALID_STABILITY_CLASSES = {"A", "B", "C", "D", "E", "F"}
PARAM_RANGES = {
    "yield_kt":       (0.1, 10_000),
    "wind_speed":      (0.5, 50.0),
    "wind_direction":  (0.0, 360.0),
    "lat":             (-90.0, 90.0),
    "lon":             (-180.0, 180.0),
}


def _validate_simulate_input(data: dict) -> dict | None:
    """
    Validate POST /simulate request body.
    Returns a dict of field → error message, or None if valid.
    """
    errors = {}

    # yield_kt is required
    yield_kt = data.get("yield_kt")
    if yield_kt is None:
        errors["yield_kt"] = "Required field: weapon yield in kilotons"
    else:
        try:
            val = float(yield_kt)
            lo, hi = PARAM_RANGES["yield_kt"]
            if not (lo <= val <= hi):
                errors["yield_kt"] = f"Must be between {lo} and {hi}"
        except (TypeError, ValueError):
            errors["yield_kt"] = "Must be a number"

    # wind_speed
    ws = data.get("wind_speed", 5.0)
    try:
        val = float(ws)
        lo, hi = PARAM_RANGES["wind_speed"]
        if not (lo <= val <= hi):
            errors["wind_speed"] = f"Must be between {lo} and {hi}"
    except (TypeError, ValueError):
        errors["wind_speed"] = "Must be a number"

    # wind_direction
    wd = data.get("wind_direction", 0.0)
    try:
        val = float(wd)
        lo, hi = PARAM_RANGES["wind_direction"]
        if not (lo <= val <= hi):
            errors["wind_direction"] = f"Must be between {lo} and {hi} degrees"
    except (TypeError, ValueError):
        errors["wind_direction"] = "Must be a number"

    # stability_class
    sc = data.get("stability_class", "D")
    if sc not in VALID_STABILITY_CLASSES:
        errors["stability_class"] = f"Must be one of {sorted(VALID_STABILITY_CLASSES)}"

    # Location — either location_id or lat/lon
    loc_id = data.get("location_id")
    if loc_id:
        loc = find_location(loc_id)
        if loc is None:
            errors["location_id"] = f"Unknown location ID: '{loc_id}'"
    else:
        # Validate custom lat/lon
        for coord in ("lat", "lon"):
            v = data.get(coord)
            if v is None:
                errors[coord] = "Required when location_id is not provided"
            else:
                try:
                    val = float(v)
                    lo, hi = PARAM_RANGES[coord]
                    if not (lo <= val <= hi):
                        errors[coord] = f"Must be between {lo} and {hi}"
                except (TypeError, ValueError):
                    errors[coord] = "Must be a number"

    return errors if errors else None


# ─── Routes ────────────────────────────────────────────────────────

@app.route("/")
def index():
    return jsonify({
        "service": "Nuclear Disaster Early-Warning Simulation API",
        "version": "2.0.0",
        "endpoints": ["/simulate (POST)", "/locations (GET)"],
    })


@app.route("/locations", methods=["GET"])
def locations():
    """Return the seeded list of nuclear facilities."""
    return jsonify({
        "status": "success",
        "data": get_locations_list(),
    })


@app.route("/simulate", methods=["POST"])
def simulate():
    """
    Run a nuclear disaster simulation.

    Expects JSON body with:
      - location_id (str, optional) OR lat/lon (float)
      - yield_kt (float, required) — weapon yield in kilotons
      - wind_speed (float, default 5.0) — m/s
      - wind_direction (float, default 0.0) — degrees, 0 = north
      - stability_class (str, default "D") — Pasquill class A–F

    Returns blast zones, plume dispersion at T+1/6/24hr, and bounds.
    """
    data = request.get_json(silent=True) or {}

    # Validate input
    errors = _validate_simulate_input(data)
    if errors:
        return jsonify({"status": "error", "errors": errors}), 400

    try:
        # Resolve location
        loc_id = data.get("location_id")
        if loc_id:
            loc = find_location(loc_id)
            lat = loc["lat"]
            lon = loc["lon"]
            loc_name = loc["name"]
            population_density = float(loc.get("population_density", 150.0))
        else:
            lat = float(data["lat"])
            lon = float(data["lon"])
            loc_name = data.get("location_name", "Custom Location")
            population_density = float(data.get("population_density", 150.0))

        result = run_simulation(
            location_id=loc_id,
            lat=lat,
            lon=lon,
            yield_kt=float(data["yield_kt"]),
            wind_speed=float(data.get("wind_speed", 5.0)),
            wind_direction=float(data.get("wind_direction", 0.0)),
            stability_class=data.get("stability_class", "D"),
            location_name=loc_name,
            population_density=population_density,
        )

        return jsonify({"status": "success", "data": result})

    except Exception as e:
        return jsonify({
            "status": "error",
            "errors": {"_general": f"Simulation failed: {str(e)}"},
        }), 500


# ─── Entry point ───────────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
