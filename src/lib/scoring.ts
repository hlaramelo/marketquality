import {
  type TradingMode,
  type Decision,
  type VolatilityData,
  type TrendData,
  type BreadthData,
  type MomentumData,
  type MacroData,
  type ExecutionWindowData,
  type PositionSize,
  type MARelation,
  type TrendDirection,
  type RegimeType,
  type ScoringWeight,
} from "./types";
import {
  type RawMarketData,
  getMovingAverages,
  getVixPercentile,
  getSectorPerformances,
} from "./market-data";
import { FOMC_DATES, SCORING_WEIGHTS, WEIGHT_DISPLAY } from "./constants";

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function maRelation(price: number, ma: number): MARelation {
  const pct = ((price - ma) / ma) * 100;
  if (pct > 0.5) return "Above";
  if (pct < -0.5) return "Below";
  return "At MA";
}

function trendFromChange(change: number): TrendDirection {
  if (change > 1) return "Rising";
  if (change < -1) return "Falling";
  return "Flat";
}

// --- VOLATILITY SCORING ---
export function scoreVolatility(data: RawMarketData): VolatilityData {
  const vixQuote = data.quotes["^VIX"];
  const vixLevel = vixQuote?.price ?? 20;
  const vixHistory = data.history["^VIX"] || [];

  // VIX level score
  let levelScore: number;
  if (vixLevel < 13) levelScore = 100;
  else if (vixLevel < 16) levelScore = 85;
  else if (vixLevel < 20) levelScore = 70;
  else if (vixLevel < 25) levelScore = 45;
  else if (vixLevel < 30) levelScore = 25;
  else levelScore = 10;

  // VIX trend (5-day)
  const recent = vixHistory.slice(-6);
  let vixTrend: TrendDirection = "Flat";
  let trendMod = 0;
  if (recent.length >= 2) {
    const fiveDayChange = recent[recent.length - 1].close - recent[recent.length - 6]?.close;
    if (fiveDayChange > 2) { vixTrend = "Rising"; trendMod = -10; }
    else if (fiveDayChange > 0.5) { vixTrend = "Rising"; trendMod = -5; }
    else if (fiveDayChange < -2) { vixTrend = "Falling"; trendMod = 10; }
    else if (fiveDayChange < -0.5) { vixTrend = "Falling"; trendMod = 5; }
  }

  // VIX percentile
  const percentile = vixHistory.length > 0 ? getVixPercentile(vixLevel, vixHistory) : 50;
  const percentileLabel = `${percentile}th`;
  let percentileScore: number;
  if (percentile < 25) percentileScore = 90;
  else if (percentile < 50) percentileScore = 70;
  else if (percentile < 75) percentileScore = 40;
  else percentileScore = 15;

  // Put/Call ratio estimate from VIX regime
  let putCallRatio: number;
  let putCallLabel: string;
  if (vixLevel < 15) { putCallRatio = 0.75; putCallLabel = "Normal"; }
  else if (vixLevel < 20) { putCallRatio = 0.85; putCallLabel = "Slightly elevated"; }
  else if (vixLevel < 25) { putCallRatio = 0.95; putCallLabel = "Fear elevated"; }
  else if (vixLevel < 30) { putCallRatio = 1.1; putCallLabel = "High fear"; }
  else { putCallRatio = 1.3; putCallLabel = "Extreme fear"; }

  let putCallScore: number;
  if (putCallRatio < 0.7) putCallScore = 80;
  else if (putCallRatio < 0.9) putCallScore = 90;
  else if (putCallRatio < 1.0) putCallScore = 60;
  else if (putCallRatio < 1.1) putCallScore = 40;
  else putCallScore = 20;

  const rawScore = (levelScore * 0.35 + percentileScore * 0.25 + putCallScore * 0.2 + (50 + trendMod) * 0.2);
  const score = Math.round(clamp(rawScore, 0, 100));

  return {
    vixLevel: Math.round(vixLevel * 100) / 100,
    vixTrend: vixLevel > 20 && vixTrend === "Rising" ? "Spiking" as TrendDirection : vixTrend,
    vixPercentile: percentileLabel,
    putCallRatio: Math.round(putCallRatio * 100) / 100,
    putCallLabel,
    score,
  };
}

// --- TREND SCORING ---
export function scoreTrend(data: RawMarketData): TrendData {
  const spxHistory = data.history["^GSPC"] || [];
  const qqqHistory = data.history["QQQ"] || [];

  const spxMA = getMovingAverages(spxHistory);
  const qqqMA = getMovingAverages(qqqHistory);

  const spxPrice = data.quotes["^GSPC"]?.price ?? spxMA.prices[0] ?? 0;
  const qqqPrice = data.quotes["QQQ"]?.price ?? qqqMA.prices[0] ?? 0;

  const spxVs20d = maRelation(spxPrice, spxMA.ma20);
  const spxVs50d = maRelation(spxPrice, spxMA.ma50);
  const spxVs200d = maRelation(spxPrice, spxMA.ma200);
  const qqqVs50d = maRelation(qqqPrice, qqqMA.ma50);

  // QQQ trend label
  let qqqTrendLabel: string;
  if (qqqVs50d === "Above") qqqTrendLabel = "Intact";
  else if (qqqVs50d === "Below") qqqTrendLabel = "Correcting";
  else qqqTrendLabel = "Neutral";

  // Regime detection
  let regime: RegimeType;
  const aboveCount = [spxVs20d, spxVs50d, spxVs200d].filter(r => r === "Above").length;
  if (aboveCount >= 2 && spxVs200d === "Above") regime = "Uptrend";
  else if (aboveCount === 0) regime = "Downtrend";
  else regime = "Correcting";

  // Score calculation
  let score = 50;
  if (spxVs20d === "Above") score += 12; else if (spxVs20d === "Below") score -= 15;
  if (spxVs50d === "Above") score += 15; else if (spxVs50d === "Below") score -= 15;
  if (spxVs200d === "Above") score += 15; else if (spxVs200d === "Below") score -= 20;
  if (qqqVs50d === "Above") score += 10; else if (qqqVs50d === "Below") score -= 12;
  if (regime === "Uptrend") score += 5;
  else if (regime === "Downtrend") score -= 10;

  return {
    spxVs20d,
    spxVs50d,
    spxVs200d,
    qqqTrend: qqqVs50d,
    qqqTrendLabel,
    regime,
    score: Math.round(clamp(score, 0, 100)),
  };
}

// --- BREADTH SCORING ---
export function scoreBreadth(data: RawMarketData): BreadthData {
  // Estimate breadth from equal-weight vs cap-weight spread and sector data
  const sectors = getSectorPerformances(data.quotes);
  const positiveCount = sectors.filter(s => s.changePercent > 0).length;
  const totalSectors = sectors.length;

  // RSP vs SPY spread as breadth proxy
  const rspChange = data.quotes["RSP"]?.changePercent ?? 0;
  const spyChange = data.quotes["SPY"]?.changePercent ?? 0;
  const breadthSpread = rspChange - spyChange;

  // Estimate % above MAs based on sector health and spread
  const sectorHealthRatio = positiveCount / totalSectors;

  // Use SPY history to estimate breadth-like metrics
  const spyHistory = data.history["SPY"] || [];
  const spyMA = getMovingAverages(spyHistory);
  const spyPrice = data.quotes["SPY"]?.price ?? 0;

  // Rough breadth estimates
  const baseBreadth = sectorHealthRatio * 100;
  const pctAbove50d = Math.round(clamp(baseBreadth * 0.8 + breadthSpread * 5, 5, 95));
  const pctAbove200d = Math.round(clamp(baseBreadth * 0.9 + (spyPrice > spyMA.ma200 ? 10 : -10), 5, 95));
  const pctAbove20d = Math.round(clamp(baseBreadth * 0.7 + breadthSpread * 8, 5, 95));

  // NYSE A/D approximation
  const nyseAD = Math.round((breadthSpread + sectorHealthRatio) * 50) / 100;
  let nyseADLabel: string;
  if (nyseAD > 1.2) nyseADLabel = "Positive";
  else if (nyseAD > 0.8) nyseADLabel = "Neutral";
  else nyseADLabel = "Negative";

  // NAS highs/lows
  const nasRatio = Math.round(positiveCount * 30 / totalSectors);
  const nasTotal = 180;
  const nasHighsLows = `${nasRatio}/${nasTotal}`;
  let nasLabel: string;
  if (nasRatio > 80) nasLabel = "Highs dominate";
  else if (nasRatio > 40) nasLabel = "Mixed";
  else nasLabel = "Lows dominate";

  // Score
  let score = 0;
  // % above 50d
  if (pctAbove50d > 60) score += 25;
  else if (pctAbove50d > 40) score += 15;
  else score += 5;

  // % above 200d
  if (pctAbove200d > 60) score += 25;
  else if (pctAbove200d > 40) score += 15;
  else score += 5;

  // % above 20d
  if (pctAbove20d > 60) score += 20;
  else if (pctAbove20d > 40) score += 12;
  else score += 4;

  // A/D
  if (nyseAD > 1.0) score += 15;
  else if (nyseAD > 0.5) score += 8;
  else score += 2;

  // NAS
  if (nasRatio > 60) score += 15;
  else if (nasRatio > 30) score += 8;
  else score += 2;

  return {
    pctAbove50d,
    pctAbove200d,
    pctAbove20d,
    nyseAD: Math.round(nyseAD * 100) / 100,
    nyseADLabel,
    nasHighsLows,
    nasHighsLowsLabel: nasLabel,
    score: Math.round(clamp(score, 0, 100)),
  };
}

// --- MOMENTUM SCORING ---
export function scoreMomentum(data: RawMarketData): MomentumData {
  const sectors = getSectorPerformances(data.quotes);
  const positiveCount = sectors.filter(s => s.changePercent > 0).length;
  const totalSectors = sectors.length;

  const leader = sectors[0];
  const laggard = sectors[sectors.length - 1];

  // Participation
  const participationRatio = positiveCount / totalSectors;
  let participation: string;
  if (participationRatio > 0.7) participation = "High";
  else if (participationRatio > 0.4) participation = "Moderate";
  else if (participationRatio > 0.2) participation = "Low";
  else participation = "Very thin";

  // Score
  let score = 0;
  // Sectors positive
  if (positiveCount >= 8) score += 35;
  else if (positiveCount >= 5) score += 25;
  else if (positiveCount >= 3) score += 15;
  else score += 5;

  // Leader strength
  if (leader && leader.changePercent > 1) score += 20;
  else if (leader && leader.changePercent > 0) score += 12;
  else score += 3;

  // Laggard damage
  if (laggard && laggard.changePercent > -0.5) score += 20;
  else if (laggard && laggard.changePercent > -1.5) score += 12;
  else score += 3;

  // Participation
  if (participationRatio > 0.7) score += 25;
  else if (participationRatio > 0.4) score += 15;
  else if (participationRatio > 0.2) score += 8;
  else score += 2;

  return {
    sectorsPositive: positiveCount,
    totalSectors,
    leader: leader?.name ?? "N/A",
    leaderChange: leader?.changePercent ?? 0,
    laggard: laggard?.name ?? "N/A",
    laggardChange: laggard?.changePercent ?? 0,
    participation,
    score: Math.round(clamp(score, 0, 100)),
  };
}

// --- MACRO SCORING ---
export function scoreMacro(data: RawMarketData): MacroData {
  const tnx = data.quotes["^TNX"];
  const dxy = data.quotes["DX-Y.NYB"];

  const tenYearYield = tnx?.price ?? 4.0;
  const tenYearChange = tnx?.change ?? 0;
  const tenYearTrend = trendFromChange(tenYearChange * 10); // amplify for sensitivity

  const dxyPrice = dxy?.price ?? 100;
  const dxyChange = dxy?.change ?? 0;
  const dxyTrend = trendFromChange(dxyChange);

  // FOMC proximity check
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  let fomcToday = false;
  let fomcEvent: string | null = null;
  let fomcPenalty = 0;

  for (const dateStr of FOMC_DATES) {
    const fomcDate = new Date(dateStr);
    const diffDays = Math.ceil((fomcDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0 || todayStr === dateStr) {
      fomcToday = true;
      fomcEvent = `FOMC DECISION TODAY`;
      fomcPenalty = 25;
      break;
    } else if (diffDays > 0 && diffDays <= 1) {
      fomcEvent = `FOMC decision tomorrow`;
      fomcPenalty = 15;
      break;
    } else if (diffDays > 0 && diffDays <= 3) {
      fomcEvent = `FOMC decision in ${diffDays} days`;
      fomcPenalty = 8;
      break;
    }
  }

  // Fed stance based on yield level
  let fedStance: string;
  let fedStanceRange: string;
  if (tenYearYield > 4.5) { fedStance = "Restrictive"; fedStanceRange = `${(tenYearYield - 0.25).toFixed(2)}-${tenYearYield.toFixed(2)}%`; }
  else if (tenYearYield > 3.5) { fedStance = "Hold"; fedStanceRange = `${(tenYearYield - 0.25).toFixed(2)}-${tenYearYield.toFixed(2)}%`; }
  else { fedStance = "Accommodative"; fedStanceRange = `${(tenYearYield - 0.25).toFixed(2)}-${tenYearYield.toFixed(2)}%`; }

  // DXY trend label
  let dxyTrendLabel: string;
  if (dxyTrend === "Rising") dxyTrendLabel = "Strengthening";
  else if (dxyTrend === "Falling") dxyTrendLabel = "Weakening";
  else dxyTrendLabel = "Stable";

  // Geopolitical (static assessment - could be enhanced)
  const geopolitical = "Moderate";
  const geopoliticalLabel = "Uncertainty";

  // Score
  let score = 60; // base

  // Yield impact
  if (tenYearYield < 3.5) score += 15;
  else if (tenYearYield < 4.0) score += 10;
  else if (tenYearYield < 4.5) score += 0;
  else score -= 10;

  // Yield trend
  if (tenYearTrend === "Rising") score -= 10;
  else if (tenYearTrend === "Falling") score += 5;

  // DXY
  if (dxyTrend === "Rising") score -= 5;
  else if (dxyTrend === "Falling") score += 5;

  // FOMC penalty
  score -= fomcPenalty;

  // Fed stance
  if (fedStance === "Accommodative") score += 10;
  else if (fedStance === "Restrictive") score -= 5;

  // Geopolitical
  score -= 5; // moderate uncertainty

  return {
    fomcToday,
    fomcEvent,
    tenYearYield: Math.round(tenYearYield * 100) / 100,
    tenYearTrend,
    dxy: Math.round(dxyPrice * 100) / 100,
    dxyTrend: dxyTrendLabel as TrendDirection,
    fedStance,
    fedStanceRange,
    geopolitical,
    geopoliticalLabel,
    score: Math.round(clamp(score, 0, 100)),
  };
}

// --- EXECUTION WINDOW ---
export function scoreExecutionWindow(data: RawMarketData): ExecutionWindowData {
  const spyHistory = data.history["SPY"] || [];
  const qqqHistory = data.history["QQQ"] || [];

  const spyPrices = spyHistory.map(h => h.close);
  const qqqPrices = qqqHistory.map(h => h.close);

  // Check if recent breakouts are holding (last 5 days momentum)
  let breakoutsWorking = false;
  let leadersHolding = false;
  let pullbacksBought = false;
  let followThrough = "Weak";

  if (spyPrices.length >= 10) {
    const last5 = spyPrices.slice(-5);
    const prev5 = spyPrices.slice(-10, -5);
    const last5Avg = last5.reduce((a, b) => a + b, 0) / 5;
    const prev5Avg = prev5.reduce((a, b) => a + b, 0) / 5;

    breakoutsWorking = last5Avg > prev5Avg;

    // Check if leaders (QQQ) maintaining gains
    if (qqqPrices.length >= 5) {
      const qqqLast5 = qqqPrices.slice(-5);
      const qqqLast5Avg = qqqLast5.reduce((a, b) => a + b, 0) / 5;
      const qqqPrev5 = qqqPrices.slice(-10, -5);
      const qqqPrev5Avg = qqqPrev5.reduce((a, b) => a + b, 0) / 5;
      leadersHolding = qqqLast5Avg > qqqPrev5Avg;
    }

    // Pullbacks bought - check if recent dips were recovered
    const last10 = spyPrices.slice(-10);
    const minLast10 = Math.min(...last10);
    const currentPrice = spyPrices[spyPrices.length - 1];
    pullbacksBought = currentPrice > minLast10 * 1.005;

    // Follow through - multi day continuation
    const consecutiveUp = last5.filter((p, i) => i > 0 && p > last5[i - 1]).length;
    if (consecutiveUp >= 3) followThrough = "Strong";
    else if (consecutiveUp >= 2) followThrough = "Moderate";
    else followThrough = "Weak";
  }

  let score = 0;
  if (breakoutsWorking) score += 25; else score += 5;
  if (leadersHolding) score += 25; else score += 5;
  if (pullbacksBought) score += 25; else score += 5;
  if (followThrough === "Strong") score += 25;
  else if (followThrough === "Moderate") score += 15;
  else score += 5;

  return {
    breakoutsWorking,
    breakoutsLabel: breakoutsWorking ? "Holding" : "Failing",
    leadersHolding,
    leadersLabel: leadersHolding ? "Holding" : "Fading",
    pullbacksBought,
    pullbacksLabel: pullbacksBought ? "Support" : "Breaking",
    followThrough,
    followThroughLabel: followThrough === "Weak" ? "Low conviction" : followThrough === "Moderate" ? "Moderate" : "High conviction",
    score: Math.round(clamp(score, 0, 100)),
  };
}

// --- MAIN SCORING ---
export function calculateScores(data: RawMarketData, mode: TradingMode) {
  const volatility = scoreVolatility(data);
  const trend = scoreTrend(data);
  const breadth = scoreBreadth(data);
  const momentum = scoreMomentum(data);
  const macro = scoreMacro(data);
  const executionWindow = scoreExecutionWindow(data);

  const w = SCORING_WEIGHTS[mode];
  const totalScore = Math.round(
    volatility.score * w.volatility +
    trend.score * w.trend +
    breadth.score * w.breadth +
    momentum.score * w.momentum +
    macro.score * w.macro
  );

  let decision: Decision;
  if (totalScore >= 80) decision = "YES";
  else if (totalScore >= 60) decision = "CAUTION";
  else decision = "NO";

  let positionSize: PositionSize;
  if (totalScore >= 80) positionSize = { label: "FULL", sublabel: "Press risk" };
  else if (totalScore >= 60) positionSize = { label: "HALF", sublabel: "A+ setups only" };
  else if (totalScore >= 40) positionSize = { label: "MINIMAL", sublabel: "Preserve capital" };
  else positionSize = { label: "NONE", sublabel: "Preserve capital" };

  const wd = WEIGHT_DISPLAY[mode];
  const weights: ScoringWeight[] = [
    { name: "Volatility", weight: w.volatility * 100, score: volatility.score, maxWeight: wd.volatility, color: "#ef4444" },
    { name: "Momentum", weight: w.momentum * 100, score: momentum.score, maxWeight: wd.momentum, color: "#f59e0b" },
    { name: "Trend", weight: w.trend * 100, score: trend.score, maxWeight: wd.trend, color: "#ef4444" },
    { name: "Breadth", weight: w.breadth * 100, score: breadth.score, maxWeight: wd.breadth, color: "#ef4444" },
    { name: "Macro", weight: w.macro * 100, score: macro.score, maxWeight: wd.macro, color: "#448aff" },
  ];

  return {
    totalScore,
    decision,
    positionSize,
    volatility,
    trend,
    breadth,
    momentum,
    macro,
    executionWindow,
    weights,
  };
}
