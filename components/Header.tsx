"use client";

export default function Header() {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-semibold text-gray-900 mb-2">
        Auto-Carrier Transportation Problem Study
      </h1>
      <p className="text-gray-600 max-w-3xl">
        Given a fleet of auto-carriers at distribution centers and dealers
        requiring vehicles, determine optimal routes and load assignments at
        minimum cost while respecting operational constraints.
      </p>
      <div className="mt-4 flex items-start gap-6">
        <div className="bg-white rounded-lg shadow p-4 flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/data/auto-carrier-9-slot.png"
            alt="9-slot auto carrier diagram"
            className="max-w-xs"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
        <div className="text-sm text-gray-500 space-y-2">
          <p>
            <strong>Carrier Capacity:</strong> 9 vehicle slots, max 40,000 lbs
          </p>
          <p>
            <strong>Loading Constraint:</strong> LIFO (Last-In-First-Out)
            ordering for pickup/delivery sequences
          </p>
          <p>
            <strong>Optimization:</strong> Powered by NextBillion.ai MVRP
            (Multi-Vehicle Routing Problem) solver
          </p>
        </div>
      </div>
    </header>
  );
}
