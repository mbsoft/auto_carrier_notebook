"use client";

import { useOptimizationStore } from "@/store/optimization-store";
import { secondsToHHmm, metersToMiles, formatCost } from "@/lib/utils/formatting";

export default function RoutesTable() {
  const { optimizationResult, selectedRouteIndex, selectRoute, formData } =
    useOptimizationStore();
  const routes = optimizationResult?.result?.routes;

  if (!routes || routes.length === 0) return null;

  const costPerMile = formData?.costPerMile || 3;

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">
        Planned Routes ({routes.length})
      </h3>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Vehicle
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Steps
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Duration
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Distance (mi)
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Setup
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Service
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Wait
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Cost
              </th>
            </tr>
          </thead>
          <tbody>
            {routes.map((route, idx) => {
              const distanceMiles = metersToMiles(route.distance);
              const totalCost = route.cost + distanceMiles * costPerMile;
              const isSelected = selectedRouteIndex === idx;

              return (
                <tr
                  key={idx}
                  onClick={() => selectRoute(idx)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-blue-50 border-l-4 border-blue-500"
                      : idx % 2 === 0
                        ? "bg-white hover:bg-gray-50"
                        : "bg-gray-50 hover:bg-gray-100"
                  }`}
                >
                  <td className="px-4 py-2 font-mono text-xs">
                    {route.vehicle}
                  </td>
                  <td className="px-4 py-2">{route.steps.length}</td>
                  <td className="px-4 py-2">
                    {secondsToHHmm(route.duration)}
                  </td>
                  <td className="px-4 py-2">{distanceMiles.toFixed(1)}</td>
                  <td className="px-4 py-2">
                    {secondsToHHmm(route.setup)}
                  </td>
                  <td className="px-4 py-2">
                    {secondsToHHmm(route.service)}
                  </td>
                  <td className="px-4 py-2">
                    {secondsToHHmm(route.waiting_time)}
                  </td>
                  <td className="px-4 py-2 font-medium">
                    {formatCost(totalCost)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-1">
        Click a row to view its route on the map
      </p>
    </div>
  );
}
