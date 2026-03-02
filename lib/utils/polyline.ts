import polyline from "@mapbox/polyline";

/**
 * Decode an encoded polyline string to GeoJSON coordinates [lng, lat]
 */
export function decodePolyline(encoded: string): [number, number][] {
  // Unescape double backslashes if present
  const unescaped = encoded.replace(/\\\\/g, "\\");
  const decoded = polyline.decode(unescaped, 5);
  // polyline.decode returns [lat, lng], we need [lng, lat] for GeoJSON
  return decoded.map(([lat, lng]) => [lng, lat] as [number, number]);
}

/**
 * Convert decoded polyline to GeoJSON LineString feature
 */
export function polylineToGeoJSON(encoded: string) {
  const coordinates = decodePolyline(encoded);
  return {
    type: "Feature" as const,
    geometry: {
      type: "LineString" as const,
      coordinates,
    },
    properties: {},
  };
}
