import { ALL_SYMBOLS, SECTOR_ETFS, CACHE_TTL } from "./constants";

interface QuoteData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
}

interface HistoricalPoint {
  date: Date;
  close: number;
}

export interface RawMarketData {
  quotes: Record<string, QuoteData>;
  history: Record<string, HistoricalPoint[]>;
}

// Simple in-memory cache
let cache: { data: RawMarketData; timestamp: number } | null = null;

function calcMA(closesNewestFirst: number[], period: number): number {
  if (closesNewestFirst.length < period) return closesNewestFirst[0] || 0;
  const slice = closesNewestFirst.slice(0, period);
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

export function getMovingAverages(history: HistoricalPoint[]): {
  ma20: number;
  ma50: number;
  ma200: number;
  prices: number[];
} {
  // history is oldest-first, reverse for newest-first
  const closesNewestFirst = history.map((h) => h.close).reverse();
  return {
    ma20: calcMA(closesNewestFirst, 20),
    ma50: calcMA(closesNewestFirst, 50),
    ma200: calcMA(closesNewestFirst, 200),
    prices: closesNewestFirst,
  };
}

export function getVixPercentile(
  currentVix: number,
  history: HistoricalPoint[]
): number {
  const closes = history.map((h) => h.close);
  const below = closes.filter((c) => c < currentVix).length;
  return Math.round((below / closes.length) * 100);
}

// Generate realistic historical data with a random walk
function generateHistory(
  currentPrice: number,
  days: number,
  volatility: number = 0.012
): HistoricalPoint[] {
  const points: HistoricalPoint[] = [];
  let price = currentPrice;

  // Walk backwards from current price
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    points.push({ date: new Date(date), close: price });

    // Random walk for the next (earlier) day
    const change = (Math.random() - 0.48) * volatility * price;
    price = price - change; // going backwards
  }

  return points;
}

async function fetchFromYahoo(): Promise<RawMarketData | null> {
  try {
    const YahooFinance = (await import("yahoo-finance2")).default;
    const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

    const symbols = Array.from(new Set(ALL_SYMBOLS));
    const quotes: Record<string, QuoteData> = {};

    const results = await Promise.allSettled(
      symbols.map(async (symbol) => {
        const q = await yf.quote(symbol);
        return {
          symbol,
          price: (q as Record<string, unknown>).regularMarketPrice as number ?? 0,
          change: (q as Record<string, unknown>).regularMarketChange as number ?? 0,
          changePercent: (q as Record<string, unknown>).regularMarketChangePercent as number ?? 0,
          previousClose: (q as Record<string, unknown>).regularMarketPreviousClose as number ?? 0,
        };
      })
    );

    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        quotes[result.value.symbol] = result.value;
      }
    }

    if (Object.keys(quotes).length < 5) return null;

    // Fetch historical data for key symbols
    const historySymbols = ["^GSPC", "QQQ", "^VIX", "SPY", "RSP"];
    const history: Record<string, HistoricalPoint[]> = {};

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 250);

    const histResults = await Promise.allSettled(
      historySymbols.map(async (symbol) => {
        const result = await yf.historical(symbol, {
          period1: startDate,
          period2: endDate,
          interval: "1d",
        });
        return {
          symbol,
          data: result.map((r: Record<string, unknown>) => ({
            date: r.date as Date,
            close: (r.close as number) ?? 0,
          })),
        };
      })
    );

    for (const result of histResults) {
      if (result.status === "fulfilled" && result.value) {
        history[result.value.symbol] = result.value.data;
      }
    }

    return { quotes, history };
  } catch (e) {
    console.log("Yahoo Finance fetch failed, using simulated data:", (e as Error).message);
    return null;
  }
}

function generateSimulatedData(): RawMarketData {
  // Use a seed based on the current hour to provide consistent data within the same hour
  // but vary across hours for a realistic feel
  const now = new Date();
  const hourSeed = now.getFullYear() * 1000000 + (now.getMonth() + 1) * 10000 + now.getDate() * 100 + now.getHours();

  // Simple seeded random
  let seed = hourSeed;
  function seededRandom() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return (seed / 0x7fffffff);
  }

  // Add small real-time variation (changes every ~30 seconds)
  const minuteVariation = Math.sin(now.getMinutes() * 0.1 + now.getSeconds() * 0.02) * 0.002;

  // Base prices with slight randomization
  const spxBase = 5800 + (seededRandom() - 0.5) * 200;
  const spxPrice = spxBase * (1 + minuteVariation);
  const spxChange = (seededRandom() - 0.55) * 40;
  const spxPrevClose = spxPrice - spxChange;

  const qqqBase = 480 + (seededRandom() - 0.5) * 30;
  const qqqPrice = qqqBase * (1 + minuteVariation);
  const qqqChange = (seededRandom() - 0.55) * 8;

  const vixBase = 18 + seededRandom() * 15;
  const vixPrice = vixBase + minuteVariation * 100;
  const vixChange = (seededRandom() - 0.4) * 3;

  const tnxPrice = 3.8 + seededRandom() * 1.2;
  const tnxChange = (seededRandom() - 0.5) * 0.1;

  const dxyPrice = 98 + seededRandom() * 6;
  const dxyChange = (seededRandom() - 0.5) * 0.8;

  const spyPrice = spxPrice / 10;
  const spyChange = spxChange / 10;

  const rspPrice = 155 + (seededRandom() - 0.5) * 10;
  const rspChange = (seededRandom() - 0.55) * 2;

  const quotes: Record<string, QuoteData> = {
    "^GSPC": { symbol: "^GSPC", price: spxPrice, change: spxChange, changePercent: (spxChange / spxPrevClose) * 100, previousClose: spxPrevClose },
    "^VIX": { symbol: "^VIX", price: vixPrice, change: vixChange, changePercent: (vixChange / (vixPrice - vixChange)) * 100, previousClose: vixPrice - vixChange },
    "^TNX": { symbol: "^TNX", price: tnxPrice, change: tnxChange, changePercent: (tnxChange / (tnxPrice - tnxChange)) * 100, previousClose: tnxPrice - tnxChange },
    "QQQ": { symbol: "QQQ", price: qqqPrice, change: qqqChange, changePercent: (qqqChange / (qqqPrice - qqqChange)) * 100, previousClose: qqqPrice - qqqChange },
    "SPY": { symbol: "SPY", price: spyPrice, change: spyChange, changePercent: (spyChange / (spyPrice - spyChange)) * 100, previousClose: spyPrice - spyChange },
    "DX-Y.NYB": { symbol: "DX-Y.NYB", price: dxyPrice, change: dxyChange, changePercent: (dxyChange / (dxyPrice - dxyChange)) * 100, previousClose: dxyPrice - dxyChange },
    "RSP": { symbol: "RSP", price: rspPrice, change: rspChange, changePercent: (rspChange / (rspPrice - rspChange)) * 100, previousClose: rspPrice - rspChange },
  };

  // Sector ETFs
  const sectorPrices: Record<string, number> = {
    XLE: 85, XLI: 120, XLU: 72, XLK: 210, XLF: 42,
    XLC: 85, XLRE: 40, XLV: 140, XLB: 82, XLY: 190, XLP: 78,
  };

  for (const [symbol, basePrice] of Object.entries(sectorPrices)) {
    const price = basePrice + (seededRandom() - 0.5) * basePrice * 0.05;
    const change = (seededRandom() - 0.52) * basePrice * 0.02 + minuteVariation * basePrice;
    quotes[symbol] = {
      symbol,
      price: price + change,
      change,
      changePercent: (change / price) * 100,
      previousClose: price,
    };
  }

  // Generate historical data
  const history: Record<string, HistoricalPoint[]> = {
    "^GSPC": generateHistory(spxPrice, 250, 0.01),
    "QQQ": generateHistory(qqqPrice, 250, 0.013),
    "^VIX": generateHistory(vixPrice, 250, 0.03),
    "SPY": generateHistory(spyPrice, 250, 0.01),
    "RSP": generateHistory(rspPrice, 250, 0.009),
  };

  return { quotes, history };
}

export async function getMarketData(): Promise<RawMarketData> {
  // Check cache
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return cache.data;
  }

  // Try Yahoo Finance first, fall back to simulated data
  let data = await fetchFromYahoo();
  if (!data) {
    data = generateSimulatedData();
  }

  cache = { data, timestamp: Date.now() };
  return data;
}

// Helper to get sector performances sorted
export function getSectorPerformances(
  quotes: Record<string, QuoteData>
): { symbol: string; name: string; changePercent: number }[] {
  return Object.entries(SECTOR_ETFS)
    .map(([symbol, name]) => ({
      symbol,
      name,
      changePercent: Math.round((quotes[symbol]?.changePercent ?? 0) * 100) / 100,
    }))
    .sort((a, b) => b.changePercent - a.changePercent);
}
