// MapView.js
// ─────────────────────────────────────────────────────────────────
// Main map component with CartoDB tiles, evacuation zone rings,
// plume overlay, ground zero marker, and smooth animations.
// ─────────────────────────────────────────────────────────────────

import React, { useMemo, useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Tooltip,
  useMap,
} from "react-leaflet";

function MapStateControls({ isDraggingSheet }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (isDraggingSheet) {
      map.dragging.disable();
      map.touchZoom.disable();
      map.doubleClickZoom.disable();
      map.scrollWheelZoom.disable();
    } else {
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
    }
  }, [map, isDraggingSheet]);

  return null;
}
import GroundZeroMarker from "./components/GroundZeroMarker";
import MapEffects from "./components/MapEffects";
import {
  TILE_LAYERS,
  HAZARD_COLORS,
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
} from "./utils/constants";

export default function MapView({
  result,
  currentTime,
  showZones,
  compareResult,
  showHistorical,
  isDark,
  isDraggingSheet,
}) {
  const tileLayer = isDark ? TILE_LAYERS.dark : TILE_LAYERS.light;
  const [animatedRadii, setAnimatedRadii] = useState({});
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleMediaQueryChange = (e) => {
      setIsMobile(e.matches);
    };
    setIsMobile(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleMediaQueryChange);
      return () => mediaQuery.removeEventListener("change", handleMediaQueryChange);
    } else {
      mediaQuery.addListener(handleMediaQueryChange);
      return () => mediaQuery.removeListener(handleMediaQueryChange);
    }
  }, []);

  // Static historical data
  const historicalIncidents = useMemo(() => [
    {
      name: "Chernobyl Disaster (1986)",
      center: [51.3893, 30.0988],
      radius_km: 30,
      description: "30 km Exclusion Zone",
    },
    {
      name: "Fukushima Daiichi Disaster (2011)",
      center: [37.4211, 141.0328],
      radius_km: 20,
      description: "20 km Evacuation Perimeter",
    },
  ], []);

  // Animate evacuation zone rings expanding in a single requestAnimationFrame loop
  useEffect(() => {
    if (!result?.evacuation_zones) {
      setAnimatedRadii({});
      return;
    }

    const zones = result.evacuation_zones;

    if (isMobile) {
      // On mobile, render final radii immediately to save CPU cycles and prevent frame drops
      const finalRadii = {};
      zones.forEach((zone) => {
        finalRadii[zone.label] = zone.radius_km * 1000;
      });
      setAnimatedRadii(finalRadii);
      return;
    }

    const duration = 800;
    const stagger = 200;
    const startTime = Date.now();
    let animFrameId;

    const tick = () => {
      const now = Date.now();
      let allDone = true;
      const nextRadii = {};

      zones.forEach((zone, i) => {
        const start = startTime + i * stagger;
        const elapsed = now - start;
        const target = zone.radius_km * 1000;

        if (elapsed < 0) {
          nextRadii[zone.label] = 0;
          allDone = false;
        } else {
          const t = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased = 1 - Math.pow(1 - t, 3);
          nextRadii[zone.label] = target * eased;
          if (t < 1) {
            allDone = false;
          }
        }
      });

      setAnimatedRadii(nextRadii);

      if (!allDone) {
        animFrameId = requestAnimationFrame(tick);
      }
    };

    animFrameId = requestAnimationFrame(tick);
    return () => {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
      }
    };
  }, [result, isMobile]);

  // Current plume features for selected time step
  const plumeFeatures = useMemo(() => {
    if (!result?.plume) return [];
    const timeData = result.plume[String(currentTime)];
    if (!timeData?.features) return [];
    return timeData.features;
  }, [result, currentTime]);

  // Source position
  const sourcePos = useMemo(() => {
    if (!result?.source) return null;
    return [result.source.lat, result.source.lon];
  }, [result]);

  // Comparison position
  const comparePos = useMemo(() => {
    if (!compareResult?.source) return null;
    return [compareResult.source.lat, compareResult.source.lon];
  }, [compareResult]);

  return (
    <div className="map-container">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
        attributionControl={true}
      >
        <TileLayer url={tileLayer.url} attribution={tileLayer.attribution} />

        <MapStateControls isDraggingSheet={isDraggingSheet} />

        {/* Camera animation */}
        <MapEffects bounds={result?.bounds} />

        {/* Evacuation zone rings */}
        {showZones &&
          result?.evacuation_zones?.map((zone) => {
            const radius = animatedRadii[zone.label] || 0;
            if (radius <= 0) return null;
            return (
              <React.Fragment key={zone.label}>
                {/* Outer glow ring */}
                <Circle
                  center={sourcePos}
                  radius={radius}
                  pathOptions={{
                    color: zone.color,
                    fillColor: zone.color,
                    fillOpacity: 0.05,
                    weight: 1,
                    opacity: 0.15,
                    dashArray: "6 4",
                  }}
                />
                {/* Main ring */}
                <Circle
                  center={sourcePos}
                  radius={radius}
                  pathOptions={{
                    color: zone.color,
                    fillColor: zone.color,
                    fillOpacity: 0.08,
                    weight: 2,
                    opacity: 0.7,
                  }}
                >
                  <Tooltip permanent direction="right" className="zone-tooltip">
                    <span style={{
                      fontFamily: "var(--font-family)",
                      fontSize: "0.6875rem",
                      fontWeight: 600,
                      color: zone.color
                    }}>
                      {zone.label} — {zone.radius_km} km
                    </span>
                  </Tooltip>
                </Circle>
              </React.Fragment>
            );
          })}

        {/* Plume points */}
        {plumeFeatures.map((f, i) => {
          const [lon, lat] = f.geometry.coordinates;
          const hazard = f.properties.hazard;
          const concentration = f.properties.concentration;
          return (
            <CircleMarker
              key={`plume-${currentTime}-${i}`}
              center={[lat, lon]}
              radius={Math.max(3, concentration * 8)}
              pathOptions={{
                color: HAZARD_COLORS[hazard] || "#34c759",
                fillColor: HAZARD_COLORS[hazard] || "#34c759",
                fillOpacity: Math.max(0.3, concentration * 0.8),
                weight: 0,
              }}
            />
          );
        })}

        {/* Ground zero marker */}
        <GroundZeroMarker
          position={sourcePos}
          name={result?.source?.name}
        />

        {/* Comparison Scenario Layer */}
        {compareResult && comparePos && showZones &&
          compareResult.evacuation_zones?.map((zone) => (
            <Circle
              key={`compare-${zone.label}`}
              center={comparePos}
              radius={zone.radius_km * 1000}
              pathOptions={{
                color: "#8e8e93",
                fillColor: "#8e8e93",
                fillOpacity: 0.03,
                weight: 1.5,
                opacity: 0.4,
                dashArray: "4 6",
              }}
            >
              <Tooltip direction="left">
                <span style={{ fontSize: "0.6875rem", fontWeight: 500 }}>
                  Ref: {compareResult.source.name} ({zone.label} — {zone.radius_km} km)
                </span>
              </Tooltip>
            </Circle>
          ))}

        {compareResult && comparePos && (
          <CircleMarker
            center={comparePos}
            radius={6}
            pathOptions={{ color: "#8e8e93", fillColor: "#ffffff", fillOpacity: 1, weight: 2 }}
          >
            <Tooltip permanent direction="top">
              <strong style={{ fontSize: "0.75rem", color: "#8e8e93" }}>
                Scenario Ref: {compareResult.source.name}
              </strong>
            </Tooltip>
          </CircleMarker>
        )}

        {/* Historical Reference Incident Layer */}
        {showHistorical &&
          historicalIncidents.map((incident) => (
            <React.Fragment key={incident.name}>
              {/* Outer boundary */}
              <Circle
                center={incident.center}
                radius={incident.radius_km * 1000}
                pathOptions={{
                  color: "#636366",
                  fillColor: "#636366",
                  fillOpacity: 0.02,
                  weight: 1.5,
                  opacity: 0.5,
                  dashArray: "5 5",
                }}
              >
                <Tooltip direction="top">
                  <span style={{ fontSize: "0.6875rem", fontWeight: 500 }}>
                    {incident.name} — {incident.description}
                  </span>
                </Tooltip>
              </Circle>
              {/* Ground zero marker */}
              <CircleMarker
                center={incident.center}
                radius={5}
                pathOptions={{ color: "#636366", fillColor: "#2c2c2e", fillOpacity: 0.9, weight: 1.5 }}
              >
                <Tooltip permanent direction="bottom">
                  <span style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#636366" }}>
                    {incident.name}
                  </span>
                </Tooltip>
              </CircleMarker>
            </React.Fragment>
          ))}
      </MapContainer>
    </div>
  );
}
