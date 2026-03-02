"use client";

import { useOptimizationStore } from "@/store/optimization-store";

export default function UnassignedTable() {
  const { optimizationResult } = useOptimizationStore();
  const unassigned = optimizationResult?.result?.unassigned;

  if (!unassigned || unassigned.length === 0) return null;

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">
        Unassigned Shipments ({unassigned.length})
      </h3>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-red-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                ID
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Type
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-700">
                Reason
              </th>
            </tr>
          </thead>
          <tbody>
            {unassigned.map((item, idx) => (
              <tr
                key={item.id}
                className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                <td className="px-4 py-2 font-mono text-xs">{item.id}</td>
                <td className="px-4 py-2">{item.type}</td>
                <td className="px-4 py-2 text-red-600">{item.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
