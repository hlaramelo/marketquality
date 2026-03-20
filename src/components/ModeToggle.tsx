"use client";

import type { TradingMode } from "@/lib/types";

interface ModeToggleProps {
  mode: TradingMode;
  onModeChange: (mode: TradingMode) => void;
}

export default function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-terminal-panel border border-terminal-border rounded overflow-hidden">
      <button
        onClick={() => onModeChange("swing")}
        className={`px-3 py-1 text-xs font-bold transition-colors ${
          mode === "swing"
            ? "bg-green-600 text-white"
            : "text-gray-400 hover:text-gray-200"
        }`}
      >
        SWING
      </button>
      <button
        onClick={() => onModeChange("day")}
        className={`px-3 py-1 text-xs font-bold transition-colors ${
          mode === "day"
            ? "bg-green-600 text-white"
            : "text-gray-400 hover:text-gray-200"
        }`}
      >
        DAY
      </button>
    </div>
  );
}
