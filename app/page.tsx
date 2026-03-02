"use client";

import Header from "@/components/Header";
import OptimizationForm from "@/components/OptimizationForm";
import ProgressBar from "@/components/ProgressBar";
import KPIPanel from "@/components/KPIPanel";
import RouteMap from "@/components/RouteMap";
import RoutesTable from "@/components/RoutesTable";
import StopsTable from "@/components/StopsTable";
import UnassignedTable from "@/components/UnassignedTable";
import { useOptimizationStore } from "@/store/optimization-store";

export default function Home() {
  const { optimizationResult, error, isOptimizing } = useOptimizationStore();
  const hasResults = !!optimizationResult?.result;

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      <Header />

      <OptimizationForm />

      <ProgressBar />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 my-4">
          <p className="text-red-800 text-sm font-medium">Error</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {hasResults && (
        <>
          <KPIPanel />
          <RouteMap />
          <RoutesTable />
          <StopsTable />
          <UnassignedTable />
        </>
      )}

      {!hasResults && !isOptimizing && !error && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">
            Configure parameters and click &ldquo;Run Optimization&rdquo; to
            begin
          </p>
        </div>
      )}
    </main>
  );
}
