import type {
  Decision,
  VolatilityData,
  TrendData,
  BreadthData,
  MomentumData,
  MacroData,
} from "./types";

export function generateAnalysis(
  decision: Decision,
  totalScore: number,
  volatility: VolatilityData,
  trend: TrendData,
  breadth: BreadthData,
  momentum: MomentumData,
  macro: MacroData
): { analysis: string; suggestedAction: string } {
  const parts: string[] = [];

  // Decision opening
  if (decision === "NO") {
    parts.push(
      `AVOID TRADING. The current environment scores ${totalScore}/100 – well below the 60-point threshold for active swing trading.`
    );
  } else if (decision === "CAUTION") {
    parts.push(
      `PROCEED WITH CAUTION. The environment scores ${totalScore}/100 – in the selective zone. Only A+ setups with tight risk management.`
    );
  } else {
    parts.push(
      `GREEN LIGHT. The environment scores ${totalScore}/100 – conditions favor active swing trading with full position sizing.`
    );
  }

  // Breadth commentary
  if (breadth.pctAbove50d < 40) {
    parts.push(
      `Market breadth is deteriorating: ${breadth.pctAbove50d}% of S&P 500 stocks trade above their 50-day moving average.`
    );
  } else if (breadth.pctAbove50d > 60) {
    parts.push(
      `Market breadth is healthy: ${breadth.pctAbove50d}% of S&P 500 stocks trade above their 50-day moving average.`
    );
  } else {
    parts.push(
      `Market breadth is mixed: ${breadth.pctAbove50d}% of S&P 500 stocks trade above their 50-day moving average.`
    );
  }

  // VIX commentary
  if (volatility.vixLevel > 25) {
    parts.push(
      `VIX at ${volatility.vixLevel} (${volatility.vixPercentile} percentile) confirms elevated fear.`
    );
  } else if (volatility.vixLevel > 20) {
    parts.push(
      `VIX at ${volatility.vixLevel} (${volatility.vixPercentile} percentile) shows above-average volatility.`
    );
  } else {
    parts.push(
      `VIX at ${volatility.vixLevel} (${volatility.vixPercentile} percentile) reflects calm conditions.`
    );
  }

  // Sector momentum
  parts.push(
    `${momentum.sectorsPositive} of ${momentum.totalSectors} sectors are positive – ${momentum.leader} leads at ${momentum.leaderChange > 0 ? "+" : ""}${momentum.leaderChange.toFixed(2)}%.`
  );

  // Macro events
  if (macro.fomcEvent) {
    parts.push(
      `${macro.fomcEvent} – injecting event risk into ${decision === "NO" ? "an already fragile" : "the current"} tape.`
    );
  }

  // Suggested action
  let suggestedAction: string;
  if (decision === "NO") {
    suggestedAction = `Suggested action: Sit on hands. Wait for breadth to improve above 50% on the 50-day MA, VIX to settle below 20, and a confirmed regime shift before re-engaging. Capital preservation is the priority.`;
  } else if (decision === "CAUTION") {
    suggestedAction = `Suggested action: Reduce position sizes to half normal. Focus only on the highest-conviction setups with defined risk. Tighten stops and take partial profits quickly.`;
  } else {
    suggestedAction = `Suggested action: Full position sizing is appropriate. Look for breakout and pullback setups in leading sectors. Trail stops to lock in gains as trends extend.`;
  }

  return {
    analysis: parts.join(" "),
    suggestedAction,
  };
}
