"use client";

import type { Decision, VolatilityData, TrendData, BreadthData, MomentumData, MacroData, PositionSize } from "@/lib/types";
import CircularScore from "./CircularScore";

interface HeroPanelProps {
  decision: Decision;
  totalScore: number;
  volatility: VolatilityData;
  trend: TrendData;
  breadth: BreadthData;
  momentum: MomentumData;
  macro: MacroData;
  positionSize: PositionSize;
  mode: string;
}

function PillarMini({ icon, label, score, color }: { icon: string; label: string; score: number; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-lg">{icon}</span>
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-lg font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

export default function HeroPanel({
  decision,
  totalScore,
  volatility,
  trend,
  breadth,
  momentum,
  macro,
  positionSize,
  mode,
}: HeroPanelProps) {
  const decisionColor =
    decision === "YES" ? "bg-green-600" : decision === "CAUTION" ? "bg-amber-600" : "bg-red-600";

  const getScoreColor = (score: number) => {
    if (score >= 70) return "#00e676";
    if (score >= 40) return "#ffab00";
    return "#ff1744";
  };

  return (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6">
      <div className="flex items-center justify-between flex-wrap gap-6">
        {/* Decision */}
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Decision</span>
            <div className={`${decisionColor} px-5 py-2 rounded text-white font-bold text-xl`}>
              {decision}
            </div>
            <span className="text-[10px] text-gray-500 capitalize">{mode} Trading</span>
          </div>

          {/* Circular score */}
          <CircularScore score={totalScore} size={110} />
        </div>

        {/* Pillar mini scores */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1 text-gray-600 text-xs">
            <span className="rotate-45 inline-block">&#10010;</span>
          </div>
          <PillarMini icon="&#9041;" label="VOLATILITY" score={volatility.score} color={getScoreColor(volatility.score)} />
          <PillarMini icon="&#8599;" label="TREND" score={trend.score} color={getScoreColor(trend.score)} />
          <PillarMini icon="&#9636;" label="BREADTH" score={breadth.score} color={getScoreColor(breadth.score)} />
          <PillarMini icon="&#9654;" label="MOMENTUM" score={momentum.score} color={getScoreColor(momentum.score)} />
          <PillarMini icon="&#9673;" label="MACRO" score={macro.score} color={getScoreColor(macro.score)} />
        </div>

        {/* Position Size */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-gray-500 uppercase tracking-widest">Position Size</span>
          <span className="text-2xl">&#9678;</span>
          <span className="text-lg font-bold text-white">{positionSize.label}</span>
          <span className="text-[10px] text-gray-500">{positionSize.sublabel}</span>
        </div>
      </div>
    </div>
  );
}
