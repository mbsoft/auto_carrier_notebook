"use client";

import { useOptimizationStore } from "@/store/optimization-store";

const KPI_CARDS = [
  { key: "nbrRoutes" as const, label: "Routes", icon: "🚛" },
  { key: "unassigned" as const, label: "Unassigned", icon: "⚠️" },
  { key: "totalTime" as const, label: "Total Time", icon: "⏱️" },
  { key: "totalDistance" as const, label: "Total Distance (mi)", icon: "📏" },
  { key: "avgStops" as const, label: "Avg Stops/Route", icon: "📍" },
];

export default function KPIPanel() {
  const { kpis } = useOptimizationStore();

  if (!kpis) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 my-6">
      {KPI_CARDS.map(({ key, label, icon }) => (
        <div
          key={key}
          className="bg-white rounded-lg shadow p-4 text-center"
        >
          <div className="text-2xl mb-1">{icon}</div>
          <div className="text-2xl font-bold text-gray-900">
            {kpis[key]}
          </div>
          <div className="text-xs text-gray-500 mt-1">{label}</div>
        </div>
      ))}
    </div>
  );
}
