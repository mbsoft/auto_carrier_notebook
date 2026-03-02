import * as turf from "@turf/turf";
import { faker } from "@faker-js/faker";
import type { Dealer, Order, AuctionHouse, VEHICLE_SPECS } from "../types";

/**
 * Filter dealers that fall within a GeoJSON polygon
 */
export function filterDealersInRegion(
  dealers: Dealer[],
  geojson: GeoJSON.FeatureCollection | GeoJSON.Feature
): Dealer[] {
  const polygon = getValidPolygon(geojson);
  if (!polygon) return [];

  return dealers.filter((dealer) => {
    const lng = parseFloat(dealer.geo.longitude);
    const lat = parseFloat(dealer.geo.latitude);
    if (isNaN(lng) || isNaN(lat)) return false;
    const point = turf.point([lng, lat]);
    return turf.booleanPointInPolygon(point, polygon);
  });
}

/**
 * Extract a valid polygon from GeoJSON (handles FeatureCollection, Feature, etc.)
 */
function getValidPolygon(
  geojson: GeoJSON.FeatureCollection | GeoJSON.Feature | GeoJSON.Geometry
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  if ("type" in geojson) {
    if (geojson.type === "FeatureCollection") {
      const feat = (geojson as GeoJSON.FeatureCollection).features.find(
        (f) =>
          f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon"
      );
      return feat || null;
    }
    if (geojson.type === "Feature") {
      return geojson as GeoJSON.Feature;
    }
    if (geojson.type === "Polygon" || geojson.type === "MultiPolygon") {
      return turf.feature(geojson as GeoJSON.Polygon | GeoJSON.MultiPolygon);
    }
  }
  return null;
}

/**
 * Get random dealers from the full set, filtered by region
 */
export function getRandomDealers(
  allDealers: Dealer[],
  geojson: GeoJSON.FeatureCollection | GeoJSON.Feature,
  count: number,
  auctionHouses: AuctionHouse[],
  vehicleSpecs: typeof VEHICLE_SPECS
): Dealer[] {
  const inRegion = filterDealersInRegion(allDealers, geojson);

  // Shuffle using Fisher-Yates
  const shuffled = [...inRegion];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const selected = shuffled.slice(0, Math.min(count, shuffled.length));

  // Generate orders for each dealer
  return selected.map((dealer) => ({
    ...dealer,
    orders: generateRandomOrders(dealer, auctionHouses, vehicleSpecs),
  }));
}

/**
 * Generate random vehicle orders for a dealer
 */
export function generateRandomOrders(
  dealer: Dealer,
  auctionHouses: AuctionHouse[],
  vehicleSpecs: typeof VEHICLE_SPECS
): Order[] {
  const makes = Object.keys(vehicleSpecs);
  const orderCount = Math.floor(Math.random() * 4) + 1; // 1-4 orders
  const orders: Order[] = [];

  for (let i = 0; i < orderCount; i++) {
    const make = faker.helpers.arrayElement(makes);
    const models = Object.keys(vehicleSpecs[make]);
    const model = faker.helpers.arrayElement(models);
    const weight = vehicleSpecs[make][model];
    const origin = faker.helpers.arrayElement(auctionHouses);

    orders.push({
      id: faker.vehicle.vin(),
      make,
      model,
      weight,
      revenue: Math.floor(Math.random() * 5000) + 15500,
      origin: {
        id: origin.id,
        lat: origin.geo.latitude,
        lng: origin.geo.longitude,
      },
      destination: {
        id: dealer.id,
        lat: parseFloat(dealer.geo.latitude),
        lng: parseFloat(dealer.geo.longitude),
      },
    });
  }

  return orders;
}
