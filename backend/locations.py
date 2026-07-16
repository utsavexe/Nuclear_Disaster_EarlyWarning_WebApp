# locations.py
# ─────────────────────────────────────────────────────────────────────
# Curated list of notable nuclear facilities worldwide.
# Coordinates sourced from IAEA PRIS database and public records.
# Curated population densities (people/km2) based on local regional statistics.
# ─────────────────────────────────────────────────────────────────────

NUCLEAR_FACILITIES = [
    # ─── India ───
    {
        "id": "kudankulam",
        "name": "Kudankulam Nuclear Power Plant",
        "country": "India",
        "lat": 8.1675,
        "lon": 77.7102,
        "type": "VVER-1000",
        "capacity_mw": 2000,
        "population_density": 450,
    },
    {
        "id": "tarapur",
        "name": "Tarapur Atomic Power Station",
        "country": "India",
        "lat": 19.8295,
        "lon": 72.6568,
        "type": "BWR / PHWR",
        "capacity_mw": 1400,
        "population_density": 650,
    },
    {
        "id": "kalpakkam",
        "name": "Madras Atomic Power Station (Kalpakkam)",
        "country": "India",
        "lat": 12.5549,
        "lon": 80.1736,
        "type": "PHWR-220",
        "capacity_mw": 440,
        "population_density": 400,
    },
    {
        "id": "rawatbhata",
        "name": "Rajasthan Atomic Power Station",
        "country": "India",
        "lat": 24.8800,
        "lon": 75.5856,
        "type": "PHWR",
        "capacity_mw": 1180,
        "population_density": 200,
    },
    {
        "id": "kaiga",
        "name": "Kaiga Nuclear Power Plant",
        "country": "India",
        "lat": 14.8563,
        "lon": 74.4369,
        "type": "PHWR-220",
        "capacity_mw": 880,
        "population_density": 120,
    },
    # ─── International (historically significant) ───
    {
        "id": "chernobyl",
        "name": "Chernobyl Nuclear Power Plant",
        "country": "Ukraine",
        "lat": 51.3893,
        "lon": 30.0988,
        "type": "RBMK-1000 (decommissioned)",
        "capacity_mw": 0,
        "population_density": 30,
    },
    {
        "id": "fukushima",
        "name": "Fukushima Daiichi Nuclear Power Plant",
        "country": "Japan",
        "lat": 37.4211,
        "lon": 141.0328,
        "type": "BWR (decommissioned)",
        "capacity_mw": 0,
        "population_density": 220,
    },
    {
        "id": "zaporizhzhia",
        "name": "Zaporizhzhia Nuclear Power Plant",
        "country": "Ukraine",
        "lat": 47.5069,
        "lon": 34.5853,
        "type": "VVER-1000",
        "capacity_mw": 5700,
        "population_density": 90,
    },
    {
        "id": "three_mile_island",
        "name": "Three Mile Island Nuclear Generating Station",
        "country": "United States",
        "lat": 40.1531,
        "lon": -76.7247,
        "type": "PWR (partially decommissioned)",
        "capacity_mw": 819,
        "population_density": 180,
    },
    {
        "id": "bruce",
        "name": "Bruce Nuclear Generating Station",
        "country": "Canada",
        "lat": 44.3253,
        "lon": -81.5979,
        "type": "CANDU PHWR",
        "capacity_mw": 6384,
        "population_density": 40,
    },
    {
        "id": "hinkley_point",
        "name": "Hinkley Point C Nuclear Power Station",
        "country": "United Kingdom",
        "lat": 51.2076,
        "lon": -3.1326,
        "type": "EPR (under construction)",
        "capacity_mw": 3260,
        "population_density": 210,
    },
    {
        "id": "barakah",
        "name": "Barakah Nuclear Energy Plant",
        "country": "UAE",
        "lat": 23.9586,
        "lon": 52.2564,
        "type": "APR-1400",
        "capacity_mw": 5600,
        "population_density": 15,
    },
    {
        "id": "flamanville",
        "name": "Flamanville Nuclear Power Plant",
        "country": "France",
        "lat": 49.5383,
        "lon": -1.8814,
        "type": "EPR / PWR",
        "capacity_mw": 2660,
        "population_density": 110,
    },
    {
        "id": "bushehr",
        "name": "Bushehr Nuclear Power Plant",
        "country": "Iran",
        "lat": 28.8312,
        "lon": 50.8866,
        "type": "VVER-1000",
        "capacity_mw": 1000,
        "population_density": 70,
    },
    {
        "id": "taishan",
        "name": "Taishan Nuclear Power Plant",
        "country": "China",
        "lat": 21.9148,
        "lon": 112.9810,
        "type": "EPR",
        "capacity_mw": 3460,
        "population_density": 280,
    },
]


def get_locations_list() -> list[dict]:
    """Return the seed list formatted for the frontend dropdown."""
    return [
        {
            "id": f["id"],
            "name": f["name"],
            "country": f["country"],
            "lat": f["lat"],
            "lon": f["lon"],
            "type": f["type"],
            "capacity_mw": f["capacity_mw"],
            "population_density": f["population_density"],
        }
        for f in NUCLEAR_FACILITIES
    ]


def find_location(location_id: str) -> dict | None:
    """Look up a facility by ID. Returns None if not found."""
    for f in NUCLEAR_FACILITIES:
        if f["id"] == location_id:
            return f
    return None
