import { create } from "zustand";
import type {
  Dealer,
  AuctionHouse,
  FormInputs,
  OptimizationResult,
  KPISummary,
} from "@/lib/types";
import { VEHICLE_SPECS } from "@/lib/types";
import { getRandomDealers } from "@/lib/utils/geospatial";
import { buildOptimizationPayload, calculateKPIs } from "@/lib/optimization";

interface OptimizationState {
  // Data
  allDealers: Dealer[];
  midwestDealers: Dealer[];
  auctionHouses: AuctionHouse[];
  regionGeoJSON: GeoJSON.FeatureCollection | null;

  // Form
  formData: FormInputs | null;

  // Optimization
  optimizationResult: OptimizationResult | null;
  kpis: KPISummary | null;
  isOptimizing: boolean;
  progress: number;
  error: string | null;

  // Selection
  selectedRouteIndex: number | null;
  selectedStopIndex: number | null;

  // Loading
  isLoadingData: boolean;

  // Actions
  loadData: () => Promise<void>;
  runOptimization: (formData: FormInputs) => Promise<void>;
  selectRoute: (index: number | null) => void;
  selectStop: (index: number | null) => void;
  reset: () => void;
}

const POLL_INTERVAL = 5000;
const MAX_POLL_ATTEMPTS = 150;

export const useOptimizationStore = create<OptimizationState>((set, get) => ({
  allDealers: [],
  midwestDealers: [],
  auctionHouses: [],
  regionGeoJSON: null,
  formData: null,
  optimizationResult: null,
  kpis: null,
  isOptimizing: false,
  progress: 0,
  error: null,
  selectedRouteIndex: null,
  selectedStopIndex: null,
  isLoadingData: false,

  loadData: async () => {
    if (get().allDealers.length > 0) return; // Already loaded
    set({ isLoadingData: true, error: null });

    try {
      const [fordRes, hondaRes, toyotaRes, regionRes, auctionRes] =
        await Promise.all([
          fetch("/data/normalized-ford.json"),
          fetch("/data/normalized-acura.json"),
          fetch("/data/normalized-toyota.json"),
          fetch("/data/midwest_region.geojson"),
          fetch("/data/auction_houses.json"),
        ]);

      const [ford, honda, toyota, region, auctions] = await Promise.all([
        fordRes.json(),
        hondaRes.json(),
        toyotaRes.json(),
        regionRes.json(),
        auctionRes.json(),
      ]);

      const allDealers: Dealer[] = [...ford, ...honda, ...toyota];

      set({
        allDealers,
        regionGeoJSON: region,
        auctionHouses: auctions,
        isLoadingData: false,
      });
    } catch (error) {
      set({
        error: `Failed to load data: ${error instanceof Error ? error.message : "Unknown error"}`,
        isLoadingData: false,
      });
    }
  },

  runOptimization: async (formData: FormInputs) => {
    const { allDealers, regionGeoJSON, auctionHouses } = get();
    if (!regionGeoJSON || auctionHouses.length === 0) {
      set({ error: "Data not loaded yet" });
      return;
    }

    set({
      formData,
      isOptimizing: true,
      progress: 0,
      error: null,
      optimizationResult: null,
      kpis: null,
      selectedRouteIndex: null,
      selectedStopIndex: null,
    });

    try {
      // 1. Get random dealers within region
      const midwestDealers = getRandomDealers(
        allDealers,
        regionGeoJSON,
        formData.nbrDealers,
        auctionHouses,
        VEHICLE_SPECS
      );
      set({ midwestDealers });

      // 2. Build optimization payload
      const payload = buildOptimizationPayload(
        formData,
        midwestDealers,
        auctionHouses
      );

      // 3. POST optimization request
      const submitRes = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!submitRes.ok) {
        const errData = await submitRes.json();
        throw new Error(errData.error || "Failed to submit optimization");
      }

      const submitData = await submitRes.json();
      const requestId = submitData.id;

      if (!requestId) {
        throw new Error("No request ID returned from optimization API");
      }

      // 4. Poll for results
      let attempts = 0;
      while (attempts < MAX_POLL_ATTEMPTS) {
        const pollRes = await fetch(`/api/optimize/${requestId}`);
        const pollData = await pollRes.json();

        if (
          pollData.status === "Ok" &&
          pollData.message === "" &&
          pollData.result
        ) {
          const kpis = calculateKPIs(pollData);
          set({
            optimizationResult: pollData,
            kpis,
            isOptimizing: false,
            progress: 100,
            selectedRouteIndex: pollData.result.routes.length > 0 ? 0 : null,
          });
          return;
        }

        // Wait and increment progress
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL));
        attempts++;
        set({ progress: Math.min(95, (attempts / MAX_POLL_ATTEMPTS) * 100) });
      }

      throw new Error(
        "Optimization timed out after " +
          (MAX_POLL_ATTEMPTS * POLL_INTERVAL) / 1000 +
          " seconds"
      );
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Optimization failed",
        isOptimizing: false,
      });
    }
  },

  selectRoute: (index) => {
    set({ selectedRouteIndex: index, selectedStopIndex: null });
  },

  selectStop: (index) => {
    set({ selectedStopIndex: index });
  },

  reset: () => {
    set({
      formData: null,
      optimizationResult: null,
      kpis: null,
      isOptimizing: false,
      progress: 0,
      error: null,
      selectedRouteIndex: null,
      selectedStopIndex: null,
      midwestDealers: [],
    });
  },
}));
