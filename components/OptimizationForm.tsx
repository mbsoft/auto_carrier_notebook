"use client";

import { useForm } from "react-hook-form";
import type { FormInputs } from "@/lib/types";
import { DEPOT_CITIES } from "@/lib/types";
import { useOptimizationStore } from "@/store/optimization-store";

const AVOID_OPTIONS = [
  { value: "toll", label: "Tolls" },
  { value: "highway", label: "Highways" },
  { value: "left_turn", label: "Left Turns" },
  { value: "u_turn", label: "U-Turns" },
  { value: "difficult_turn", label: "Difficult Turns" },
];

const CONSTRAINT_OPTIONS = [
  { value: "follow_lifo_order", label: "LIFO Loading Order" },
  { value: "time_windows", label: "Time Windows" },
];

const OBJECTIVE_OPTIONS = [
  { value: "minimize_num_depots", label: "Minimize # Depots" },
  { value: "even_distribution", label: "Even Distribution" },
];

function getDefaultShiftStart(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(12, 0, 0, 0);
  return d.toISOString().slice(0, 16);
}

function getDefaultShiftEnd(): string {
  const d = new Date();
  d.setDate(d.getDate() + 6);
  d.setHours(23, 0, 0, 0);
  return d.toISOString().slice(0, 16);
}

export default function OptimizationForm() {
  const { isOptimizing, isLoadingData, runOptimization, loadData } =
    useOptimizationStore();

  const { register, handleSubmit, watch } = useForm<FormInputs>({
    defaultValues: {
      depotCities: ["Chicago", "Columbus", "Indianapolis", "Pittsburgh"],
      destinationDepots: ["Chicago", "Columbus"],
      shiftStart: getDefaultShiftStart(),
      shiftEnd: getDefaultShiftEnd(),
      objectiveFunction: "duration",
      trucksAtDepot: 5,
      nbrDealers: 15,
      customConstraints: ["follow_lifo_order", "time_windows"],
      maxTasks: 20,
      maxDistance: 500,
      maxWorkingHrs: 10,
      fixedCosts: 1000,
      costPerHour: 150,
      costPerMile: 3,
      avoidRoutes: [],
      customObjectives: [],
    },
  });

  const onSubmit = async (data: FormInputs) => {
    await loadData();
    runOptimization(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white rounded-lg shadow p-6 mb-6"
    >
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Configuration
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Depot Cities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Depot Cities
          </label>
          <div className="space-y-1 max-h-48 overflow-y-auto border rounded p-2">
            {DEPOT_CITIES.map((city) => (
              <label key={city} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={city}
                  {...register("depotCities")}
                  className="rounded"
                />
                {city}
              </label>
            ))}
          </div>
        </div>

        {/* Destination Depots */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Destination Depots
          </label>
          <div className="space-y-1 max-h-48 overflow-y-auto border rounded p-2">
            {DEPOT_CITIES.map((city) => (
              <label key={city} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={city}
                  {...register("destinationDepots")}
                  className="rounded"
                />
                {city}
              </label>
            ))}
          </div>
        </div>

        {/* Time Configuration */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Shift Start
            </label>
            <input
              type="datetime-local"
              {...register("shiftStart")}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Shift End
            </label>
            <input
              type="datetime-local"
              {...register("shiftEnd")}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Objective
            </label>
            <select
              {...register("objectiveFunction")}
              className="w-full border rounded px-3 py-1.5 text-sm"
            >
              <option value="duration">Minimize Time</option>
              <option value="distance">Minimize Distance</option>
            </select>
          </div>
        </div>

        {/* Vehicle Configuration */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trucks per Depot
            </label>
            <input
              type="number"
              {...register("trucksAtDepot", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
              min={1}
              max={50}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Dealers
            </label>
            <input
              type="number"
              {...register("nbrDealers", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
              min={1}
              max={200}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Tasks per Vehicle
            </label>
            <input
              type="number"
              {...register("maxTasks", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
        </div>

        {/* Constraints */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Distance (km)
            </label>
            <input
              type="number"
              {...register("maxDistance", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Working Hours
            </label>
            <input
              type="number"
              {...register("maxWorkingHrs", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Constraints
            </label>
            <div className="space-y-1">
              {CONSTRAINT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    value={opt.value}
                    {...register("customConstraints")}
                    className="rounded"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Costs & Avoidance */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fixed Cost ($)
            </label>
            <input
              type="number"
              {...register("fixedCosts", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cost per Hour ($)
            </label>
            <input
              type="number"
              {...register("costPerHour", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cost per Mile ($)
            </label>
            <input
              type="number"
              {...register("costPerMile", { valueAsNumber: true })}
              className="w-full border rounded px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Route Avoidance
            </label>
            <div className="space-y-1">
              {AVOID_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    value={opt.value}
                    {...register("avoidRoutes")}
                    className="rounded"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Custom Objectives
            </label>
            <div className="space-y-1">
              {OBJECTIVE_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    value={opt.value}
                    {...register("customObjectives")}
                    className="rounded"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="mt-6">
        <button
          type="submit"
          disabled={isOptimizing || isLoadingData}
          className="px-6 py-2.5 rounded text-white font-medium text-sm transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          style={{
            backgroundColor: isOptimizing || isLoadingData ? undefined : "#1E4865",
          }}
        >
          {isLoadingData
            ? "Loading Data..."
            : isOptimizing
              ? "Optimizing..."
              : "Run Optimization"}
        </button>
      </div>
    </form>
  );
}
