"use client";

import { useOptimizationStore } from "@/store/optimization-store";

export default function ProgressBar() {
  const { isOptimizing, progress } = useOptimizationStore();

  if (!isOptimizing) return null;

  return (
    <div className="w-full my-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">
          Optimizing routes...
        </span>
        <span className="text-sm text-gray-500">
          {Math.round(progress)}%
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #1cc117, #1E4865)",
          }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-1">
        Polling optimization API (may take several minutes for large datasets)
      </p>
    </div>
  );
}
