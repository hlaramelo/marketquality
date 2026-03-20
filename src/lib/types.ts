export type Decision = "YES" | "CAUTION" | "NO";
export type TradingMode = "swing" | "day";
export type TrendDirection = "Rising" | "Falling" | "Flat" | "Spiking" | "Strengthening" | "Weakening" | "Stable";
export type RegimeType = "Uptrend" | "Correcting" | "Downtrend";
export type MARelation = "Above" | "Below" | "At MA";

export interface TickerItem {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface VolatilityData {
  vixLevel: number;
  vixTrend: TrendDirection;
  vixPercentile: string; // e.g. "25th"
  putCallRatio: number;
  putCallLabel: string;
  score: number;
}

export interface TrendData {
  spxVs20d: MARelation;
  spxVs50d: MARelation;
  spxVs200d: MARelation;
  qqqTrend: MARelation;
  qqqTrendLabel: string;
  regime: RegimeType;
  score: number;
}

export interface BreadthData {
  pctAbove50d: number;
  pctAbove200d: number;
  pctAbove20d: number;
  nyseAD: number;
  nyseADLabel: string;
  nasHighsLows: string;
  nasHighsLowsLabel: string;
  score: number;
}

export interface MomentumData {
  sectorsPositive: number;
  totalSectors: number;
  leader: string;
  leaderChange: number;
  laggard: string;
  laggardChange: number;
  participation: string;
  score: number;
}

export interface MacroData {
  fomcToday: boolean;
  fomcEvent: string | null;
  tenYearYield: number;
  tenYearTrend: TrendDirection;
  dxy: number;
  dxyTrend: TrendDirection;
  fedStance: string;
  fedStanceRange: string;
  geopolitical: string;
  geopoliticalLabel: string;
  score: number;
}

export interface ExecutionWindowData {
  breakoutsWorking: boolean;
  breakoutsLabel: string;
  leadersHolding: boolean;
  leadersLabel: string;
  pullbacksBought: boolean;
  pullbacksLabel: string;
  followThrough: string;
  followThroughLabel: string;
  score: number;
}

export interface SectorPerformance {
  symbol: string;
  name: string;
  changePercent: number;
}

export interface ScoringWeight {
  name: string;
  weight: number;
  score: number;
  maxWeight: string;
  color: string;
}

export interface PositionSize {
  label: string;
  sublabel: string;
}

export interface AlertEvent {
  type: string;
  message: string;
}

export interface DashboardData {
  timestamp: string;
  mode: TradingMode;
  decision: Decision;
  totalScore: number;
  positionSize: PositionSize;
  ticker: TickerItem[];
  volatility: VolatilityData;
  trend: TrendData;
  breadth: BreadthData;
  momentum: MomentumData;
  macro: MacroData;
  executionWindow: ExecutionWindowData;
  sectors: SectorPerformance[];
  weights: ScoringWeight[];
  alert: AlertEvent | null;
  analysis: string;
  suggestedAction: string;
}
