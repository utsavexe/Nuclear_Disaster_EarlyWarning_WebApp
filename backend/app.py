# app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from simulation import gaussian_plume

app = Flask(__name__)
CORS(app)

@app.route("/")
def index():
    return "Backend running"

@app.route("/simulate", methods=["POST"])
def simulate():
    data = request.get_json() or {}
    try:
        wind_speed = float(data.get("wind_speed", 5.0))
        wind_direction = float(data.get("wind_direction", 0.0))
        emission_rate = float(data.get("emission_rate", 1000.0))
        release_height = float(data.get("release_height", 10.0))
        # optional source lat/lon
        lat0 = float(data.get("lat", 28.6139))
        lon0 = float(data.get("lon", 77.2090))

        geojson = gaussian_plume(
            wind_speed=wind_speed,
            wind_direction_deg=wind_direction,
            Q=emission_rate,
            H=release_height,
            lat0=lat0,
            lon0=lon0
        )
        return jsonify({"status": "success", "data": geojson})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
