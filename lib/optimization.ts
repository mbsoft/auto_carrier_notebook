import type {
  FormInputs,
  Dealer,
  AuctionHouse,
  OptimizationRequest,
  OptimizationVehicle,
  OptimizationShipment,
  OptimizationDepot,
  OptimizationResult,
  KPISummary,
} from "./types";
import { secondsToHHmm, metersToMiles } from "./utils/formatting";

/**
 * Build the full MVRP optimization payload for the NextBillion API
 */
export function buildOptimizationPayload(
  formData: FormInputs,
  dealers: Dealer[],
  auctionHouses: AuctionHouse[]
): OptimizationRequest {
  // Build locations array - auction houses first, then dealer locations
  const locationMap = new Map<string, number>();
  const locationList: string[] = [];

  // Add auction house locations
  auctionHouses.forEach((ah) => {
    const key = `${ah.geo.latitude},${ah.geo.longitude}`;
    if (!locationMap.has(key)) {
      locationMap.set(key, locationList.length);
      locationList.push(key);
    }
  });

  // Add dealer locations
  dealers.forEach((dealer) => {
    const lat = parseFloat(dealer.geo.latitude);
    const lng = parseFloat(dealer.geo.longitude);
    const key = `${lat},${lng}`;
    if (!locationMap.has(key)) {
      locationMap.set(key, locationList.length);
      locationList.push(key);
    }
  });

  // Build depots from auction houses in selected depot cities
  const depots: OptimizationDepot[] = auctionHouses
    .filter((ah) => formData.depotCities.includes(ah.city))
    .map((ah) => ({
      id: ah.id,
      location_index: locationMap.get(
        `${ah.geo.latitude},${ah.geo.longitude}`
      )!,
      description: `${ah.name} - ${ah.city}`,
    }));

  // Shift time windows (unix timestamps)
  const shiftStart = Math.floor(new Date(formData.shiftStart).getTime() / 1000);
  const shiftEnd = Math.floor(new Date(formData.shiftEnd).getTime() / 1000);

  // Build vehicles
  const vehicles: OptimizationVehicle[] = [];
  const depotIds = depots.map((d) => d.id);
  const endDepotIds = auctionHouses
    .filter((ah) => formData.destinationDepots.includes(ah.city))
    .map((ah) => ah.id);

  let truckIndex = 0;
  for (const depot of depots) {
    for (let i = 0; i < formData.trucksAtDepot; i++) {
      truckIndex++;
      vehicles.push({
        id: `truck-${String(truckIndex).padStart(3, "0")}`,
        description: `Auto-carrier #${truckIndex} at ${depot.description}`,
        start_depot_ids: [depot.id],
        end_depot_ids: endDepotIds.length > 0 ? endDepotIds : [depot.id],
        capacity: [9, 40000],
        costs: {
          fixed: Math.round(formData.fixedCosts),
          per_hour: Math.round(formData.costPerHour),
          per_km: Math.round(formData.costPerMile / 0.621371), // Convert $/mile to $/km
        },
        max_tasks: formData.maxTasks || undefined,
        max_distance: formData.maxDistance ? Math.round(formData.maxDistance * 1000) : undefined, // km to m
        max_working_time: formData.maxWorkingHrs
          ? formData.maxWorkingHrs * 3600
          : undefined,
        time_window: [shiftStart, shiftEnd],
      });
    }
  }

  // Build shipments from dealer orders
  const shipments: OptimizationShipment[] = [];
  const followLifo = formData.customConstraints.includes("follow_lifo_order");
  const useTimeWindows = formData.customConstraints.includes("time_windows");

  dealers.forEach((dealer) => {
    if (!dealer.orders) return;
    dealer.orders.forEach((order) => {
      const originKey = `${order.origin.lat},${order.origin.lng}`;
      const destKey = `${order.destination.lat},${order.destination.lng}`;
      const originIndex = locationMap.get(originKey);
      const destIndex = locationMap.get(destKey);

      if (originIndex === undefined || destIndex === undefined) return;

      const shipment: OptimizationShipment = {
        pickup: {
          id: `pickup-${order.id}`,
          description: `${order.id}|${order.make}|${dealer.name}`,
          location_index: originIndex,
          service: 3600,
          setup: 3600,
          ...(useTimeWindows ? { time_windows: [[shiftStart, shiftEnd]] } : {}),
        },
        delivery: {
          id: `delivery-${order.id}`,
          description: `Deliver to ${dealer.name}`,
          location_index: destIndex,
          service: 1800,
          ...(useTimeWindows ? { time_windows: [[shiftStart, shiftEnd]] } : {}),
        },
        amount: [1, order.weight],
        ...(followLifo ? { follow_lifo_order: true } : {}),
      };

      shipments.push(shipment);
    });
  });

  // Build options
  const avoidList = formData.avoidRoutes.length > 0 ? formData.avoidRoutes : undefined;
  const isDistanceCost = formData.objectiveFunction === "distance" || formData.objectiveFunction === "air_distance";

  return {
    description: `Auto-Carrier Routing for ${dealers.length} dealers`,
    locations: { location: locationList },
    vehicles: vehicles.map((v) => ({
      ...v,
      costs: {
        fixed: v.costs.fixed,
        ...(isDistanceCost
          ? { per_km: v.costs.per_km }
          : { per_hour: v.costs.per_hour }),
      },
    })),
    shipments,
    depots,
    options: {
      objective: {
        travel_cost: formData.objectiveFunction,
        ...(formData.customObjectives.includes("minimize_num_depots")
          ? { minimise_num_depots: true }
          : {}),
      },
      routing: {
        mode: "truck",
        ...(avoidList ? { avoid: avoidList } : {}),
      },
    },
  };
}

/**
 * Calculate KPI summary from optimization result
 */
export function calculateKPIs(result: OptimizationResult): KPISummary {
  const summary = result.result.summary;
  const routes = result.result.routes;
  const totalSteps = routes.reduce((sum, r) => sum + r.steps.length, 0);

  return {
    nbrRoutes: summary.routes,
    unassigned: summary.unassigned,
    totalTime: secondsToHHmm(summary.duration),
    totalDistance: metersToMiles(summary.distance).toFixed(1),
    avgStops: summary.routes > 0
      ? (totalSteps / summary.routes).toFixed(1)
      : "0",
  };
}
