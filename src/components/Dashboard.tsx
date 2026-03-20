"use client";

import { useState } from "react";
import type { TradingMode } from "@/lib/types";
import { useMarketData } from "@/hooks/useMarketData";
import TickerBar from "./TickerBar";
import ModeToggle from "./ModeToggle";
import HeroPanel from "./HeroPanel";
import AlertBanner from "./AlertBanner";
import PillarCard from "./PillarCard";
import ExecutionWindow from "./ExecutionWindow";
import SectorPerformance from "./SectorPerformance";
import ScoringWeights from "./ScoringWeights";
import TerminalAnalysis from "./TerminalAnalysis";

interface MetricRowLocal {
  label: string;
  value: string | number;
  status: string;
  statusColor: "green" | "red" | "amber" | "blue" | "gray";
}

function getVolatilityMetrics(v: NonNullable<ReturnType<typeof useMarketData>["data"]>["volatility"]): MetricRowLocal[] {
  return [
    {
      label: "VIX Level",
      value: v.vixLevel.toFixed(2),
      status: v.vixLevel > 25 ? "High" : v.vixLevel > 20 ? "Elevated" : v.vixLevel > 15 ? "Normal" : "Low",
      statusColor: v.vixLevel > 25 ? "red" : v.vixLevel > 20 ? "amber" : "green",
    },
    {
      label: "VIX Trend",
      value: v.vixTrend,
      status: v.vixTrend === "Spiking" ? "Spiking" : v.vixTrend,
      statusColor: v.vixTrend === "Falling" ? "green" : v.vixTrend === "Flat" ? "gray" : "red",
    },
    {
      label: "VIX 1Y %ile",
      value: v.vixPercentile,
      status: parseInt(v.vixPercentile) > 75 ? "High" : parseInt(v.vixPercentile) > 50 ? "Elevated" : "Normal",
      statusColor: parseInt(v.vixPercentile) > 75 ? "red" : parseInt(v.vixPercentile) > 50 ? "amber" : "green",
    },
    {
      label: "Put/Call",
      value: v.putCallRatio.toFixed(2),
      status: v.putCallLabel,
      statusColor: v.putCallRatio > 1.0 ? "red" : v.putCallRatio > 0.9 ? "amber" : "green",
    },
  ];
}

function getTrendMetrics(t: NonNullable<ReturnType<typeof useMarketData>["data"]>["trend"]): MetricRowLocal[] {
  const maColor = (rel: string): "green" | "red" | "amber" => rel === "Above" ? "green" : rel === "Below" ? "red" : "amber";
  return [
    { label: "SPX vs 20d", value: t.spxVs20d, status: t.spxVs20d === "At MA" ? "Neutral" : t.spxVs20d, statusColor: maColor(t.spxVs20d) },
    { label: "SPX vs 50d", value: t.spxVs50d, status: t.spxVs50d === "Below" ? "Weak" : t.spxVs50d, statusColor: maColor(t.spxVs50d) },
    { label: "SPX vs 200d", value: t.spxVs200d, status: t.spxVs200d === "Above" ? "Intact" : "Broken", statusColor: maColor(t.spxVs200d) },
    { label: "QQQ Trend", value: t.qqqTrend, status: t.qqqTrendLabel, statusColor: t.qqqTrend === "Above" ? "green" : t.qqqTrend === "Below" ? "red" : "amber" },
    { label: "Regime", value: t.regime, status: t.regime, statusColor: t.regime === "Uptrend" ? "green" : t.regime === "Correcting" ? "amber" : "red" },
  ];
}

function getBreadthMetrics(b: NonNullable<ReturnType<typeof useMarketData>["data"]>["breadth"]): MetricRowLocal[] {
  const pctColor = (pct: number): "green" | "red" | "amber" => pct > 60 ? "green" : pct > 40 ? "amber" : "red";
  const pctStatus = (pct: number): string => pct > 60 ? "Healthy" : pct > 40 ? "Weak" : "Very weak";
  return [
    { label: "% > 50d MA", value: `${b.pctAbove50d}%`, status: pctStatus(b.pctAbove50d), statusColor: pctColor(b.pctAbove50d) },
    { label: "% > 200d MA", value: `${b.pctAbove200d}%`, status: pctStatus(b.pctAbove200d), statusColor: pctColor(b.pctAbove200d) },
    { label: "% > 20d MA", value: `${b.pctAbove20d}%`, status: pctStatus(b.pctAbove20d), statusColor: pctColor(b.pctAbove20d) },
    { label: "NYSE A/D", value: b.nyseAD.toFixed(1) + ":1", status: b.nyseADLabel, statusColor: b.nyseADLabel === "Positive" ? "green" : b.nyseADLabel === "Neutral" ? "amber" : "red" },
    { label: "NAS Highs/Lows", value: b.nasHighsLows, status: b.nasHighsLowsLabel, statusColor: b.nasHighsLowsLabel === "Highs dominate" ? "green" : b.nasHighsLowsLabel === "Mixed" ? "amber" : "red" },
  ];
}

function getMomentumMetrics(m: NonNullable<ReturnType<typeof useMarketData>["data"]>["momentum"]): MetricRowLocal[] {
  return [
    {
      label: "Sectors +",
      value: `${m.sectorsPositive}/${m.totalSectors}`,
      status: m.sectorsPositive > 7 ? "Broad" : m.sectorsPositive > 4 ? "Mixed" : "Very thin",
      statusColor: m.sectorsPositive > 7 ? "green" : m.sectorsPositive > 4 ? "amber" : "red",
    },
    {
      label: "Leader",
      value: m.leader,
      status: `${m.leaderChange >= 0 ? "+" : ""}${m.leaderChange.toFixed(2)}%`,
      statusColor: m.leaderChange > 0 ? "green" : "red",
    },
    {
      label: "Laggard",
      value: m.laggard,
      status: `${m.laggardChange >= 0 ? "+" : ""}${m.laggardChange.toFixed(2)}%`,
      statusColor: "red",
    },
    {
      label: "Participation",
      value: m.participation,
      status: m.participation,
      statusColor: m.participation === "High" ? "green" : m.participation === "Moderate" ? "amber" : "red",
    },
  ];
}

function getMacroMetrics(m: NonNullable<ReturnType<typeof useMarketData>["data"]>["macro"]): MetricRowLocal[] {
  return [
    {
      label: "FOMC",
      value: m.fomcToday ? "TODAY" : m.fomcEvent ? "Soon" : "Clear",
      status: m.fomcToday ? "Event risk!" : m.fomcEvent ? "Upcoming" : "Clear",
      statusColor: m.fomcToday ? "red" : m.fomcEvent ? "amber" : "green",
    },
    {
      label: "10Y Yield",
      value: `${m.tenYearYield.toFixed(2)}%`,
      status: m.tenYearTrend,
      statusColor: m.tenYearTrend === "Rising" ? "red" : m.tenYearTrend === "Falling" ? "green" : "gray",
    },
    {
      label: "DXY",
      value: m.dxy.toFixed(2),
      status: m.dxyTrend,
      statusColor: m.dxyTrend === "Strengthening" ? "amber" : m.dxyTrend === "Weakening" ? "green" : "gray",
    },
    {
      label: "Fed Stance",
      value: m.fedStance,
      status: m.fedStanceRange,
      statusColor: m.fedStance === "Accommodative" ? "green" : m.fedStance === "Hold" ? "amber" : "red",
    },
    {
      label: "Geopolitical",
      value: m.geopolitical,
      status: m.geopoliticalLabel,
      statusColor: m.geopoliticalLabel === "Calm" ? "green" : "amber",
    },
  ];
}

export default function Dashboard() {
  const [mode, setMode] = useState<TradingMode>("swing");
  const { data, loading, error, secondsAgo, refresh } = useMarketData(mode);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-300 mb-2">Loading Market Data...</div>
          <div className="text-sm text-gray-500">Fetching live data from Yahoo Finance</div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-bold text-red-400 mb-2">Error Loading Data</div>
          <div className="text-sm text-gray-500 mb-4">{error}</div>
          <button
            onClick={refresh}
            className="px-4 py-2 bg-terminal-border rounded text-sm text-gray-300 hover:bg-terminal-border/80"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-[#0a0e17] font-mono">
      {/* Header */}
      <div className="border-b border-terminal-border">
        <div className="max-w-[1400px] mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-green-400 text-lg">&#9651;</span>
            <span className="text-sm font-bold text-white">SHOULD I BE TRADING?</span>
            <span className="text-[10px] text-gray-600 uppercase tracking-wider">Market Quality Terminal</span>
          </div>
          <div className="flex items-center gap-4">
            <ModeToggle mode={mode} onModeChange={setMode} />
            <div className="flex items-center gap-2">
              <div className="live-dot" />
              <span className="text-[10px] text-green-400 font-bold">LIVE</span>
            </div>
            <span className="text-[10px] text-gray-500">{secondsAgo}s ago</span>
          </div>
        </div>
      </div>

      {/* Ticker Bar */}
      <TickerBar items={data.ticker} />

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-4 py-4 space-y-4">
        {/* Hero Panel */}
        <HeroPanel
          decision={data.decision}
          totalScore={data.totalScore}
          volatility={data.volatility}
          trend={data.trend}
          breadth={data.breadth}
          momentum={data.momentum}
          macro={data.macro}
          positionSize={data.positionSize}
          mode={mode}
        />

        {/* Alert Banner */}
        <AlertBanner alert={data.alert} />

        {/* Pillar Detail Cards + Macro */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <PillarCard
            icon="&#9041;"
            title="Volatility"
            score={data.volatility.score}
            metrics={getVolatilityMetrics(data.volatility)}
          />
          <PillarCard
            icon="&#8599;"
            title="Trend"
            score={data.trend.score}
            metrics={getTrendMetrics(data.trend)}
          />
          <PillarCard
            icon="&#9636;"
            title="Breadth"
            score={data.breadth.score}
            metrics={getBreadthMetrics(data.breadth)}
          />
          <PillarCard
            icon="&#9654;"
            title="Momentum"
            score={data.momentum.score}
            metrics={getMomentumMetrics(data.momentum)}
          />
          <PillarCard
            icon="&#9673;"
            title="Macro"
            score={data.macro.score}
            metrics={getMacroMetrics(data.macro)}
          />
        </div>

        {/* Bottom Row - 3 panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ExecutionWindow data={data.executionWindow} />
          <SectorPerformance sectors={data.sectors} />
          <ScoringWeights weights={data.weights} totalScore={data.totalScore} />
        </div>

        {/* Terminal Analysis */}
        <TerminalAnalysis
          analysis={data.analysis}
          suggestedAction={data.suggestedAction}
          timestamp={data.timestamp}
        />

        {/* Footer */}
        <div className="text-center py-4 text-[10px] text-gray-600">
          Created with Yahoo Finance Data
        </div>
      </div>
    </div>
  );
}
