import { NextResponse } from "next/server";
import { getMarketData, getSectorPerformances } from "@/lib/market-data";
import { calculateScores } from "@/lib/scoring";
import { generateAnalysis } from "@/lib/analysis";
import { TICKER_SYMBOLS } from "@/lib/constants";
import type { TradingMode, DashboardData, TickerItem, AlertEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const mode = (url.searchParams.get("mode") as TradingMode) || "swing";

    const rawData = await getMarketData();
    const scores = calculateScores(rawData, mode);
    const { analysis, suggestedAction } = generateAnalysis(
      scores.decision,
      scores.totalScore,
      scores.volatility,
      scores.trend,
      scores.breadth,
      scores.momentum,
      scores.macro
    );

    // Build ticker data
    const ticker: TickerItem[] = TICKER_SYMBOLS.map((symbol) => {
      const q = rawData.quotes[symbol];
      let displaySymbol = symbol;
      if (symbol === "^GSPC") displaySymbol = "SPX";
      else if (symbol === "^VIX") displaySymbol = "VIX";
      else if (symbol === "^TNX") displaySymbol = "TNX";
      else if (symbol === "DX-Y.NYB") displaySymbol = "DXY";

      return {
        symbol: displaySymbol,
        price: q?.price ?? 0,
        change: q?.change ?? 0,
        changePercent: q?.changePercent ?? 0,
      };
    });

    // Sectors
    const sectors = getSectorPerformances(rawData.quotes);

    // Alert
    let alert: AlertEvent | null = null;
    if (scores.macro.fomcEvent) {
      const alertMessage = scores.macro.fomcToday
        ? "Rate decision at 2:00 PM ET. Fed widely expected to hold at " +
          scores.macro.fedStanceRange +
          ". Press conference at 2:30 PM."
        : scores.macro.fomcEvent + ". Consider reducing exposure ahead of the event.";

      alert = {
        type: scores.macro.fomcToday ? "FOMC DECISION TODAY" : "FOMC UPCOMING",
        message: alertMessage,
      };
    }

    const data: DashboardData = {
      timestamp: new Date().toISOString(),
      mode,
      decision: scores.decision,
      totalScore: scores.totalScore,
      positionSize: scores.positionSize,
      ticker,
      volatility: scores.volatility,
      trend: scores.trend,
      breadth: scores.breadth,
      momentum: scores.momentum,
      macro: scores.macro,
      executionWindow: scores.executionWindow,
      sectors,
      weights: scores.weights,
      alert,
      analysis,
      suggestedAction,
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error("Market data fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch market data" },
      { status: 500 }
    );
  }
}
