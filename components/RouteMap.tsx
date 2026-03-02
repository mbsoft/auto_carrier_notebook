"use client";

import { useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useOptimizationStore } from "@/store/optimization-store";
import { decodePolyline } from "@/lib/utils/polyline";

const MAP_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const CENTER: [number, number] = [-83.1265, 40.1177]; // Ohio area
const ZOOM = 5;

export default function RouteMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const {
    midwestDealers,
    auctionHouses,
    optimizationResult,
    selectedRouteIndex,
    selectedStopIndex,
  } = useOptimizationStore();

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: MAP_STYLE,
      center: CENTER,
      zoom: ZOOM,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Add dealer markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || midwestDealers.length === 0) return;

    const onStyleLoad = () => {
      // Remove existing source/layer if present
      if (map.getLayer("dealers-layer")) map.removeLayer("dealers-layer");
      if (map.getSource("dealers")) map.removeSource("dealers");

      const features = midwestDealers.map((d) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [
            parseFloat(d.geo.longitude),
            parseFloat(d.geo.latitude),
          ],
        },
        properties: { name: d.name, id: d.id },
      }));

      map.addSource("dealers", {
        type: "geojson",
        data: { type: "FeatureCollection", features },
      });

      map.addLayer({
        id: "dealers-layer",
        type: "circle",
        source: "dealers",
        paint: {
          "circle-radius": 4,
          "circle-color": "#ea4335",
          "circle-opacity": 0.8,
        },
      });
    };

    if (map.isStyleLoaded()) {
      onStyleLoad();
    } else {
      map.on("load", onStyleLoad);
    }
  }, [midwestDealers]);

  // Add auction house markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || auctionHouses.length === 0) return;

    const addAuctions = () => {
      if (map.getLayer("auctions-layer")) map.removeLayer("auctions-layer");
      if (map.getSource("auctions")) map.removeSource("auctions");

      const features = auctionHouses.map((ah) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [ah.geo.longitude, ah.geo.latitude],
        },
        properties: { name: ah.name, city: ah.city },
      }));

      map.addSource("auctions", {
        type: "geojson",
        data: { type: "FeatureCollection", features },
      });

      map.addLayer({
        id: "auctions-layer",
        type: "circle",
        source: "auctions",
        paint: {
          "circle-radius": 8,
          "circle-color": "#1cc117",
          "circle-opacity": 0.8,
        },
      });
    };

    if (map.isStyleLoaded()) {
      addAuctions();
    } else {
      map.on("load", addAuctions);
    }
  }, [auctionHouses]);

  // Draw selected route
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    // Clean up previous route layers
    const layersToRemove = [
      "route-casing",
      "route-inner",
      "route-arrows",
      "stops-layer",
      "stops-label-layer",
    ];
    layersToRemove.forEach((id) => {
      if (map.getLayer(id)) map.removeLayer(id);
    });
    ["route-source", "stops-source"].forEach((id) => {
      if (map.getSource(id)) map.removeSource(id);
    });

    if (
      selectedRouteIndex === null ||
      !optimizationResult?.result?.routes?.[selectedRouteIndex]
    )
      return;

    const route = optimizationResult.result.routes[selectedRouteIndex];

    // Decode and add route line
    if (route.geometry) {
      const coordinates = decodePolyline(route.geometry);

      map.addSource("route-source", {
        type: "geojson",
        data: {
          type: "Feature",
          geometry: { type: "LineString", coordinates },
          properties: {},
        },
      });

      map.addLayer({
        id: "route-casing",
        type: "line",
        source: "route-source",
        paint: {
          "line-color": "#cf9ae2",
          "line-width": 10,
          "line-opacity": 0.3,
        },
      });

      map.addLayer({
        id: "route-inner",
        type: "line",
        source: "route-source",
        paint: {
          "line-color": "#1E4865",
          "line-width": 4,
        },
      });

      // Fit bounds
      if (coordinates.length > 0) {
        const bounds = new maplibregl.LngLatBounds(
          coordinates[0],
          coordinates[0]
        );
        coordinates.forEach((c) => bounds.extend(c as [number, number]));
        map.fitBounds(bounds, { padding: 50, duration: 1000 });
      }
    }

    // Add stop markers
    const stopFeatures = route.steps.map((step, idx) => ({
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [step.snapped_location[1], step.snapped_location[0]],
      },
      properties: {
        type: step.type,
        sequence: idx + 1,
        description: step.description,
      },
    }));

    map.addSource("stops-source", {
      type: "geojson",
      data: { type: "FeatureCollection", features: stopFeatures },
    });

    map.addLayer({
      id: "stops-layer",
      type: "circle",
      source: "stops-source",
      paint: {
        "circle-radius": 8,
        "circle-color": [
          "match",
          ["get", "type"],
          "pickup",
          "#1cc117",
          "delivery",
          "#ea4335",
          "start",
          "#1E4865",
          "end",
          "#1E4865",
          "#888888",
        ],
        "circle-stroke-color": "#ffffff",
        "circle-stroke-width": 2,
      },
    });

    map.addLayer({
      id: "stops-label-layer",
      type: "symbol",
      source: "stops-source",
      layout: {
        "text-field": ["get", "sequence"],
        "text-size": 10,
        "text-offset": [0, 0],
        "text-allow-overlap": true,
      },
      paint: {
        "text-color": "#ffffff",
      },
    });
  }, [selectedRouteIndex, optimizationResult]);

  return (
    <div className="my-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Route Map</h3>
      <div
        ref={mapContainerRef}
        className="w-full rounded-lg shadow overflow-hidden"
        style={{ height: "500px" }}
      />
      <div className="flex gap-4 mt-2 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ backgroundColor: "#ea4335" }}
          />
          Dealers
        </span>
        <span className="flex items-center gap-1">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ backgroundColor: "#1cc117" }}
          />
          Auction Houses / Pickups
        </span>
        <span className="flex items-center gap-1">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ backgroundColor: "#1E4865" }}
          />
          Depot Start/End
        </span>
      </div>
    </div>
  );
}
