// FOMC meeting dates for 2025-2026
export const FOMC_DATES = [
  "2025-01-29", "2025-03-19", "2025-05-07", "2025-06-18",
  "2025-07-30", "2025-09-17", "2025-11-05", "2025-12-17",
  "2026-01-28", "2026-03-18", "2026-04-29", "2026-06-17",
  "2026-07-29", "2026-09-16", "2026-10-28", "2026-12-16",
];

// Sector ETF symbols and display names
export const SECTOR_ETFS: Record<string, string> = {
  XLE: "Energy",
  XLI: "Industrials",
  XLU: "Utilities",
  XLK: "Technology",
  XLF: "Financials",
  XLC: "Communication Svcs",
  XLRE: "Real Estate",
  XLV: "Health Care",
  XLB: "Materials",
  XLY: "Cons Disc",
  XLP: "Cons Staples",
};

// Scoring weights (configurable)
export const SCORING_WEIGHTS = {
  swing: {
    volatility: 0.25,
    trend: 0.20,
    breadth: 0.20,
    momentum: 0.25,
    macro: 0.10,
  },
  day: {
    volatility: 0.30,
    trend: 0.25,
    breadth: 0.15,
    momentum: 0.20,
    macro: 0.10,
  },
};

// Weight display percentages
export const WEIGHT_DISPLAY = {
  swing: {
    volatility: "+25%",
    trend: "+20%",
    breadth: "+20%",
    momentum: "+25%",
    macro: "+10%",
  },
  day: {
    volatility: "+30%",
    trend: "+25%",
    breadth: "+15%",
    momentum: "+20%",
    macro: "+10%",
  },
};

// Ticker symbols for the scrolling bar
export const TICKER_SYMBOLS = [
  "QQQ", "^VIX", "^TNX", "DX-Y.NYB", "XLE", "XLI", "XLU",
  "^GSPC", "QQQ", "^VIX",
];

// All symbols we need to fetch
export const ALL_SYMBOLS = [
  "^GSPC",   // S&P 500
  "^VIX",    // VIX
  "^TNX",    // 10-Year Treasury Yield
  "QQQ",     // Nasdaq 100 ETF
  "SPY",     // S&P 500 ETF
  "DX-Y.NYB", // US Dollar Index
  "RSP",     // Equal-weight S&P 500
  ...Object.keys(SECTOR_ETFS),
];

// Cache TTL in milliseconds
export const CACHE_TTL = 30_000;

// Client refresh interval in milliseconds
export const REFRESH_INTERVAL = 45_000;
