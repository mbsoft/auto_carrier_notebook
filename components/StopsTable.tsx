"use client";

import { useOptimizationStore } from "@/store/optimization-store";
import { unixToDateTimeString } from "@/lib/utils/formatting";

export default function StopsTable() {
  const { optimizationResult, selectedRouteIndex, selectedStopIndex, selectStop } =
    useOptimizationStore();

  if (selectedRouteIndex === null || !optimizationResult?.result?.routes) {
    return null;
  }

  const route = optimizationResult.result.routes[selectedRouteIndex];
  if (!route) return null;

  const steps = route.steps;

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">
        Stop Details &mdash; {route.vehicle}
      </h3>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                #
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                Type
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                Arrival
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                Departure
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                VIN
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                Make
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                Location
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-700">
                Load
              </th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step, idx) => {
              // Parse description: "VIN|make|location" for pickup/delivery
              const parts = step.description?.split("|") ?? [];
              const vin = parts[0] ?? "-";
              const make = parts[1] ?? "-";
              const location = parts[2] ?? step.description ?? "-";

              const isSelected = selectedStopIndex === idx;
              const typeColor =
                step.type === "pickup"
                  ? "text-green-700 bg-green-50"
                  : step.type === "delivery"
                    ? "text-red-700 bg-red-50"
                    : "text-blue-700 bg-blue-50";

              return (
                <tr
                  key={idx}
                  onClick={() => selectStop(idx)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-blue-50"
                      : idx % 2 === 0
                        ? "bg-white hover:bg-gray-50"
                        : "bg-gray-50 hover:bg-gray-100"
                  }`}
                >
                  <td className="px-3 py-2 text-gray-500">{idx + 1}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${typeColor}`}
                    >
                      {step.type}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {unixToDateTimeString(step.arrival)}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {unixToDateTimeString(step.departure)}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {step.type === "start" || step.type === "end" ? "-" : vin}
                  </td>
                  <td className="px-3 py-2">
                    {step.type === "start" || step.type === "end" ? "-" : make}
                  </td>
                  <td className="px-3 py-2 text-xs">{location}</td>
                  <td className="px-3 py-2 text-xs">
                    {step.load[0]} units, {step.load[1].toLocaleString()} lbs
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
