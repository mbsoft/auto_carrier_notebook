// ---- Dealer & Order Types ----

export interface DealerGeo {
  latitude: string;
  longitude: string;
}

export interface DealerAddress {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
}

export interface Dealer {
  id: string;
  name: string;
  address: DealerAddress;
  geo: DealerGeo;
  orders?: Order[];
}

export interface Order {
  id: string; // VIN
  make: string;
  model: string;
  weight: number;
  revenue: number;
  origin: {
    id: string;
    lat: number;
    lng: number;
  };
  destination: {
    id: string;
    lat: number;
    lng: number;
  };
}

// ---- Auction House ----

export interface AuctionHouse {
  id: string;
  name: string;
  city: string;
  state: string;
  geo: {
    latitude: number;
    longitude: number;
  };
}

// ---- Vehicle / Truck ----

export interface Vehicle {
  id: string;
  description: string;
  depot: string;
  startDepotIds: string[];
  endDepotIds: string[];
  capacity: [number, number]; // [slots, max_weight_lbs]
  costs: {
    fixed: number;
    per_hour: number;
    per_km: number;
  };
  maxTasks: number | null;
  maxDistance: number | null;
  maxWorkingTime: number | null;
  timeWindow: [number, number]; // [unix_start, unix_end]
}

// ---- Optimization API ----

export interface OptimizationShipment {
  pickup: {
    id: string;
    description: string;
    location_index: number;
    service: number;
    setup: number;
    time_windows?: [number, number][];
  };
  delivery: {
    id: string;
    description: string;
    location_index: number;
    service: number;
    setup?: number;
    time_windows?: [number, number][];
  };
  amount: [number, number]; // [units, weight_lbs]
  follow_lifo_order?: boolean;
}

export interface OptimizationVehicle {
  id: string;
  description: string;
  start_depot_ids: string[];
  end_depot_ids: string[];
  capacity: [number, number];
  costs: {
    fixed: number;
    per_hour?: number;
    per_km?: number;
  };
  max_tasks?: number | null;
  max_distance?: number | null;
  max_working_time?: number | null;
  time_window: [number, number];
}

export interface OptimizationDepot {
  id: string;
  location_index: number;
  description: string;
}

export interface OptimizationRequest {
  description: string;
  locations: { location: string[] };
  vehicles: OptimizationVehicle[];
  shipments: OptimizationShipment[];
  depots: OptimizationDepot[];
  options: {
    objective: {
      travel_cost: string;
      minimise_num_depots?: boolean;
    };
    routing: {
      mode: string;
      avoid?: string[];
    };
  };
}

// ---- Optimization Result ----

export interface RouteStep {
  id: number;
  type: "start" | "pickup" | "delivery" | "end";
  description: string;
  arrival: number;
  departure: number;
  snapped_location: [number, number];
  load: [number, number];
}

export interface OptimizationRoute {
  vehicle: string;
  description: string;
  steps: RouteStep[];
  duration: number;
  distance: number;
  setup: number;
  service: number;
  waiting_time: number;
  cost: number;
  geometry: string; // encoded polyline
}

export interface UnassignedShipment {
  id: string;
  type: string;
  reason: string;
}

export interface OptimizationResultSummary {
  distance: number;
  duration: number;
  routes: number;
  unassigned: number;
}

export interface OptimizationResult {
  id: string;
  status: string;
  message: string;
  result: {
    summary: OptimizationResultSummary;
    routes: OptimizationRoute[];
    unassigned: UnassignedShipment[];
  };
}

export interface KPISummary {
  nbrRoutes: number;
  unassigned: number;
  totalTime: string;
  totalDistance: string;
  avgStops: string;
}

// ---- Form Inputs ----

export interface FormInputs {
  depotCities: string[];
  destinationDepots: string[];
  shiftStart: string;
  shiftEnd: string;
  objectiveFunction: "duration" | "distance" | "air_distance";
  trucksAtDepot: number;
  nbrDealers: number;
  customConstraints: string[];
  maxTasks: number;
  maxDistance: number;
  maxWorkingHrs: number;
  fixedCosts: number;
  costPerHour: number;
  costPerMile: number;
  avoidRoutes: string[];
  customObjectives: string[];
}

// ---- Constants ----

export const DEPOT_CITIES = [
  "Chicago",
  "Columbus",
  "Indianapolis",
  "Pittsburgh",
  "Detroit",
  "Cleveland",
  "St. Louis",
  "Milwaukee",
  "Cincinnati",
  "Gary",
  "Fort Wayne",
] as const;

export const VEHICLE_SPECS: Record<string, Record<string, number>> = {
  Honda: { Ridgeline: 6050, Accord: 3216, Fit: 2496 },
  Toyota: { Tundra: 6800, Camry: 3190, Yaris: 2295 },
  Ford: { F350: 9900, Focus: 2097, Fiesta: 3620 },
};

export const MAX_CARRIER_SLOTS = 9;
export const MAX_CARRIER_WEIGHT = 40000; // lbs
