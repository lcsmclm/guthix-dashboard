"use client";

import { useEffect, useState } from "react";

interface PiHoleSummary {
  queries?: {
    total?: number;
    blocked?: number;
    percent_blocked?: number;
  };
}

export default function PiHoleStats() {
  const [stats, setStats] = useState<PiHoleSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchPiHoleData = async () => {
      console.log("Fetching Pi-hole data...");

      try {
        const response = await fetch("/api/pihole-stats", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || `Server responded with ${response.status}`,
          );
        }

        if (mounted) {
          setStats(data);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      }
    };

    // Fetch immediately
    fetchPiHoleData();

    // Then every 60 seconds
    const interval = setInterval(fetchPiHoleData, 60000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (error) {
    return (
      <div className="text-red-500">Error loading Pi-hole data: {error}</div>
    );
  }

  if (!stats) {
    return <div className="text-gray-500">Connecting to Pi-hole v6...</div>;
  }

  return (
    <div className="p-5 font-sans">
      <h2 className="text-2xl font-bold mb-4">Pi-hole v6 Status</h2>

      <div className="flex gap-5">
        <div className="border border-gray-300 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-700">Total Queries</h3>

          <p className="text-2xl font-bold">{stats.queries?.total ?? 0}</p>
        </div>

        <div className="border border-gray-300 p-4 rounded-lg text-red-500">
          <h3 className="text-lg font-medium">Queries Blocked</h3>

          <p className="text-2xl font-bold">{stats.queries?.blocked ?? 0}</p>
        </div>

        <div className="border border-gray-300 p-4 rounded-lg text-green-500">
          <h3 className="text-lg font-medium">Percent Blocked</h3>

          <p className="text-2xl font-bold">
            {stats.queries?.percent_blocked?.toFixed(1) ?? 0}%
          </p>
        </div>
      </div>
    </div>
  );
}
