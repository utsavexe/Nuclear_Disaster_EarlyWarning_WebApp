"""Quick smoke test for the simulation engine and Flask API."""
import sys
sys.path.insert(0, ".")

from simulation import run_simulation, compute_blast_zones
from locations import get_locations_list, find_location

# Test 1: Blast zones
print("=== Test 1: Blast Zone Computation ===")
zones = compute_blast_zones(20)
for z in zones:
    print(f"  {z['label']}: {z['radius_km']} km")
assert len(zones) == 3
print("  PASS\n")

# Test 2: Locations
print("=== Test 2: Location Database ===")
locs = get_locations_list()
print(f"  {len(locs)} facilities loaded")
kk = find_location("kudankulam")
print(f"  Kudankulam: {kk['lat']}, {kk['lon']}")
assert kk is not None
assert find_location("nonexistent") is None
print("  PASS\n")

# Test 3: Full simulation
print("=== Test 3: Full Simulation ===")
r = run_simulation("kudankulam", 8.1675, 77.7102, 20, 5.0, 270, "D", "Kudankulam NPP")
print(f"  Source: {r['source']['name']}")
print(f"  Zones: {len(r['evacuation_zones'])}")
print(f"  Plume time steps: {list(r['plume'].keys())}")
print(f"  T+1hr features: {len(r['plume']['1']['features'])}")
print(f"  T+6hr features: {len(r['plume']['6']['features'])}")
print(f"  T+24hr features: {len(r['plume']['24']['features'])}")
print(f"  Bounds: {r['bounds']}")
assert r['plume']['24']['features']
assert r['evacuation_zones'][0]['radius_km'] > 0
print("  PASS\n")

# Test 4: Flask app import
print("=== Test 4: Flask App ===")
from app import app
client = app.test_client()

# GET /locations
resp = client.get("/locations")
data = resp.get_json()
assert resp.status_code == 200
assert data["status"] == "success"
print(f"  GET /locations: {len(data['data'])} facilities")

# POST /simulate with valid data
resp = client.post("/simulate", json={
    "location_id": "kudankulam",
    "yield_kt": 20,
    "wind_speed": 5,
    "wind_direction": 270,
    "stability_class": "D"
})
data = resp.get_json()
assert resp.status_code == 200
assert data["status"] == "success"
print(f"  POST /simulate (valid): {data['status']}")

# POST /simulate with bad data
resp = client.post("/simulate", json={
    "yield_kt": -5,
    "wind_speed": "not_a_number",
})
assert resp.status_code == 400
data = resp.get_json()
print(f"  POST /simulate (invalid): {data['status']}, errors: {list(data['errors'].keys())}")

# POST /simulate with missing yield
resp = client.post("/simulate", json={})
assert resp.status_code == 400
data = resp.get_json()
assert "yield_kt" in data["errors"]
print(f"  POST /simulate (empty): correctly requires yield_kt")

print("  PASS\n")

print("All tests passed!")
