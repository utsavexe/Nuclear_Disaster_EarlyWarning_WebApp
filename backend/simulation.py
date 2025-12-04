# simulation.py
import math
import json

def gaussian_plume(wind_speed=5.0, wind_direction_deg=0.0, Q=1000.0, H=10.0, lat0=28.6139, lon0=77.2090):
    """
    Basic Gaussian plume grid generator (very simplified).
    Returns a GeoJSON-like FeatureCollection with point features.
    """
    features = []

    # Convert wind direction to radians and define downwind axis.
    theta = math.radians(wind_direction_deg)
    # We'll generate in meters in plume coordinate system
    # grid in downwind (x) from 100 m to 5000 m, crosswind y from -2000..2000
    x_vals = list(range(100, 5001, 200))
    y_vals = list(range(-2000, 2001, 200))

    # small helper for dispersion coefficients (empirical, very basic)
    def sigma_y(x):
        return 0.22 * x * (1 + 0.0001 * x)**(-0.5)  # not physically exact, just shape

    def sigma_z(x):
        return 0.20 * x * (1 + 0.0002 * x)**(-0.5)

    # conversion meters -> degrees (approx)
    meters_per_deg_lat = 111320.0
    meters_per_deg_lon = 40075000.0 * math.cos(math.radians(lat0)) / 360.0

    for x in x_vals:
        sy = sigma_y(x)
        sz = sigma_z(x)
        if sy <= 0 or sz <= 0:
            continue
        for y in y_vals:
            # Gaussian plume concentration at ground (z=0)
            # simplified: C = Q / (2*pi*u*sy*sz) * exp(-y^2/(2*sy^2)) * exp(-(H^2)/(2*sz^2))
            denom = 2.0 * math.pi * max(0.0001, wind_speed) * sy * sz
            exponent = math.exp(- (y*y) / (2.0 * sy * sy)) * math.exp(-(H*H) / (2.0 * sz * sz))
            C = (Q / denom) * exponent

            # convert plume coords (x,y) rotated by wind direction into geographic lat/lon
            # plume coords: downwind = +x, crosswind = +y (right of plume)
            # rotate by theta (wind direction): local dx,dy in meters from source
            dx = x * math.cos(theta) - y * math.sin(theta)
            dy = x * math.sin(theta) + y * math.cos(theta)

            lat = lat0 + (dy / meters_per_deg_lat)
            lon = lon0 + (dx / meters_per_deg_lon)

            # hazard classification thresholds (tweak as needed)
            if C > 0.08:
                hazard = "high"
            elif C > 0.02:
                hazard = "medium"
            elif C > 0.005:
                hazard = "low"
            else:
                hazard = "safe"

            feature = {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [lon, lat]},
                "properties": {
                    "concentration": C,
                    "hazard": hazard,
                    "x": x,
                    "y": y
                }
            }
            features.append(feature)

    fc = {"type": "FeatureCollection", "features": features}
    return fc
