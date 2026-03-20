"use client";

import type { SectorPerformance as SectorData } from "@/lib/types";

interface SectorPerformanceProps {
  sectors: SectorData[];
}

export default function SectorPerformance({ sectors }: SectorPerformanceProps) {
  const maxAbsChange = Math.max(...sectors.map((s) => Math.abs(s.changePercent)), 0.5);

  return (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm">&#9636;</span>
        <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">
          Sector Performance
        </span>
      </div>
      <div className="space-y-1.5">
        {sectors.map((sector) => {
          const isPositive = sector.changePercent >= 0;
          const barWidth = (Math.abs(sector.changePercent) / maxAbsChange) * 100;
          const barColor = isPositive ? "bg-green-600" : "bg-red-600";

          return (
            <div key={sector.symbol} className="flex items-center gap-2 text-xs">
              <span className="w-24 text-gray-400 truncate">{sector.name}</span>
              <div className="flex-1 h-3 bg-terminal-border/50 rounded-sm overflow-hidden relative">
                <div
                  className={`h-full ${barColor} rounded-sm transition-all duration-500`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <span
                className={`w-14 text-right font-semibold ${
                  isPositive ? "text-green-400" : "text-red-400"
                }`}
              >
                {isPositive ? "+" : ""}
                {sector.changePercent.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
