"use client";

import type { ScoringWeight } from "@/lib/types";

interface ScoringWeightsProps {
  weights: ScoringWeight[];
  totalScore: number;
}

export default function ScoringWeights({ weights, totalScore }: ScoringWeightsProps) {
  return (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm">&#9881;</span>
        <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">
          Scoring Weights
        </span>
      </div>
      <div className="space-y-2">
        {weights.map((w) => (
          <div key={w.name} className="flex items-center gap-2 text-xs">
            <span className="w-20 text-gray-400">{w.name}</span>
            <div className="flex-1 h-3 bg-terminal-border/50 rounded-sm overflow-hidden">
              <div
                className="h-full rounded-sm transition-all duration-500"
                style={{
                  width: `${w.score}%`,
                  backgroundColor: w.color,
                }}
              />
            </div>
            <span className="text-white font-bold w-8 text-right">{w.score}</span>
            <span className="text-gray-500 w-10 text-right">{w.maxWeight}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-terminal-border flex items-center justify-between">
        <span className="text-xs text-gray-400">TOTAL SCORE</span>
        <span
          className={`text-2xl font-bold ${
            totalScore >= 80
              ? "text-green-400"
              : totalScore >= 60
              ? "text-amber-400"
              : "text-red-400"
          }`}
        >
          {totalScore}/100
        </span>
      </div>
      <div className="mt-3 space-y-1 text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
          <span className="text-gray-500">80-100: YES (press risk)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          <span className="text-gray-500">60-79: CAUTION (selective)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
          <span className="text-gray-500">&lt;60: NO (preserve capital)</span>
        </div>
      </div>
    </div>
  );
}
