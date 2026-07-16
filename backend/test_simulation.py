"""Unit tests for the simulation engine (dispersion math, blast scaling)."""
import unittest
import math
import sys
sys.path.insert(0, ".")

from simulation import (
    compute_blast_zones,
    _meters_per_deg_lon,
    _sigma_y,
    _sigma_z,
    compute_plume
)

class TestSimulationMath(unittest.TestCase):
    def test_blast_zones_scaling(self):
        """Test Glasstone & Dolan cube-root scaling law for blast zones."""
        # 20 kt weapon
        zones_20 = compute_blast_zones(20.0, population_density=100.0)
        self.assertEqual(len(zones_20), 3)
        
        severe = zones_20[0]
        moderate = zones_20[1]
        light = zones_20[2]
        
        # Radii values should match yield^(1/3) * K
        expected_root = 20.0 ** (1.0 / 3.0)
        self.assertAlmostEqual(severe["radius_km"], round(expected_root * 0.28, 2))
        self.assertAlmostEqual(moderate["radius_km"], round(expected_root * 0.70, 2))
        self.assertAlmostEqual(light["radius_km"], round(expected_root * 1.50, 2))

        # Check population estimates calculation
        # Area_severe = pi * R_severe^2
        expected_area_severe = math.pi * (severe["radius_km"] ** 2)
        expected_pop_severe = int(round(expected_area_severe * 100.0))
        # Account for rounding formatting in code
        self.assertGreaterEqual(severe["population_estimate"], expected_pop_severe - 100)
        self.assertLessEqual(severe["population_estimate"], expected_pop_severe + 100)

    def test_meters_per_deg_lon(self):
        """Test longitude distance scale conversion at different latitudes."""
        # At equator, 1 degree longitude is approx 111,320m
        eq_dist = _meters_per_deg_lon(0.0)
        self.assertTrue(110_000 < eq_dist < 112_000)

        # At 60 deg latitude, it should be cos(60) = 0.5 of equator
        lat_60_dist = _meters_per_deg_lon(60.0)
        self.assertAlmostEqual(lat_60_dist, eq_dist * 0.5, delta=10.0)

    def test_dispersion_coefficients(self):
        """Test Pasquill-Gifford dispersion curves (Briggs urban parameters)."""
        # Distance x = 1000m, Class D
        sy_d = _sigma_y(1000.0, "D")
        sz_d = _sigma_z(1000.0, "D")
        
        # sy(1000) = 0.08 * 1000 * (1 + 0.0001*1000)^(-0.5) = 80 * (1.1)^(-0.5) = 76.277
        self.assertAlmostEqual(sy_d, 76.28, places=2)
        # sz(1000) = 0.06 * 1000 * (1 + 0.0015*1000)^(-0.5) = 60 * (2.5)^(-0.5) = 37.947
        self.assertAlmostEqual(sz_d, 37.95, places=2)

        # Class A coefficients should be higher than Class F (more dispersion)
        self.assertGreater(_sigma_y(1000.0, "A"), _sigma_y(1000.0, "F"))
        self.assertGreater(_sigma_z(1000.0, "A"), _sigma_z(1000.0, "F"))

    def test_plume_generation(self):
        """Test full plume dispersion simulation output format and boundaries."""
        # Setup coordinates: New Delhi-ish (28.6, 77.2)
        plume = compute_plume(
            wind_speed=4.5,
            wind_direction_deg=270.0, # West wind, blows East
            yield_kt=50.0,
            stability_class="D",
            lat0=28.6,
            lon0=77.2
        )
        
        # Should have correct time steps
        self.assertEqual(list(plume.keys()), ["1", "6", "24"])
        
        # Features should be GeoJSON compliant
        t24_plume = plume["24"]
        self.assertEqual(t24_plume["type"], "FeatureCollection")
        self.assertTrue(len(t24_plume["features"]) > 0)
        
        # Confirm plume coordinates blow downwind Eastward (longitude increases)
        for f in t24_plume["features"]:
            coords = f["geometry"]["coordinates"]
            self.assertGreater(coords[0], 77.2)  # lon > GZ lon (blows East)

if __name__ == "__main__":
    unittest.main()
