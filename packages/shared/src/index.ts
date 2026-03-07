// Shared types between frontend and backend

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PivotLevels {
  pp: number;
  r1: number;
  r2: number;
  r3: number;
  s1: number;
  s2: number;
  s3: number;
}

export interface CandlePattern {
  name: string;
  nameVi: string;
  type: 'bullish' | 'bearish' | 'neutral';
  description: string;
  index: number;
}

export interface Signal {
  type: 'BUY' | 'SELL';
  price: number;
  time: string;
  reason: string;
  strength: number;
}

export interface PriceAlert {
  id: string;
  type: 'resistance' | 'support';
  price: number;
  label: string;
  atrDistance: number;
  strength: 'Rất mạnh' | 'Mạnh' | 'Trung bình';
  confidence: number;
  testCount: number;
  rrRatio: string;
  action: string;
  pattern: string;
  scalp: number;
  swing: number;
  stopLoss: number;
  stopLossAdjusted: boolean;
  auto: boolean;
}

export interface TrendLine {
  startIndex: number;
  endIndex: number;
  startPrice: number;
  endPrice: number;
  type: 'support' | 'resistance' | 'channel';
  color: string;
}

export interface MarketStructureResult {
  trend: 'UPTREND' | 'DOWNTREND' | 'SIDEWAYS';
  swings: { type: 'HH' | 'HL' | 'LH' | 'LL' | 'SH' | 'SL'; price: number; index: number }[];
  lastSwing: string;
}

export interface Ticker24h {
  priceChange: number;
  priceChangePercent: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  quoteVolume: number;
  weightedAvgPrice: number;
}

export interface OrderBookLevel {
  price: number;
  qty: number;
}

export interface OrderBookData {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  bidTotal: number;
  askTotal: number;
  imbalance: number;
  strongBidZones: { price: number; qty: number }[];
  strongAskZones: { price: number; qty: number }[];
}

export interface FundingRateData {
  fundingRate: number;
  nextFundingTime: number;
  bias: 'LONG_SQUEEZE' | 'SHORT_SQUEEZE' | 'NEUTRAL';
}

export interface OpenInterestData {
  openInterest: number;
  symbol: string;
}

export interface LongShortRatio {
  longAccount: number;
  shortAccount: number;
  longShortRatio: number;
  timestamp: number;
}

export interface TakerVolume {
  buySellRatio: number;
  buyVol: number;
  sellVol: number;
  timestamp: number;
}

export interface MarkPriceData {
  markPrice: number;
  indexPrice: number;
  lastFundingRate: number;
  nextFundingTime: number;
  interestRate: number;
  premium: number;
  premiumPct: number;
}

export interface LiquidationEvent {
  symbol: string;
  side: 'BUY' | 'SELL';
  price: number;
  qty: number;
  time: number;
}

export interface OIHistory {
  sumOpenInterest: number;
  sumOpenInterestValue: number;
  timestamp: number;
}

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  body: string;
  publishedOn: number;
  categories: string;
}

export interface SymbolInfo {
  value: string;
  label: string;
  icon: string;
}

// API response types
export interface AnalysisOverview {
  pivots: PivotLevels;
  patterns: CandlePattern[];
  signals: Signal[];
  alerts: PriceAlert[];
  sentiment: { bullPct: number; bearPct: number };
  marketStructure: MarketStructureResult | null;
  rsi: number[];
  macd: { macd: number[]; signal: number[]; histogram: number[] };
  trendLines: TrendLine[];
  atr: number;
}

export interface MultiTFTimeframeData {
  timeframe: string;
  rsi: number;
  macdHistogram: number;
  ema9: number;
  ema21: number;
  trend: 'UP' | 'DOWN' | 'SIDEWAYS';
  patterns: string[];
  bullPct: number;
}

export interface MultiTFAnalysis {
  timeframes: MultiTFTimeframeData[];
  overallBias: 'LONG' | 'SHORT' | 'NEUTRAL';
  confluenceScore: number;
  htfTrend: string;
  summary: string;
}

// WebSocket message types
export interface WSCandleUpdate {
  type: 'candle';
  symbol: string;
  timeframe: string;
  candle: Candle;
  isClosed: boolean;
}

export interface WSTickerUpdate {
  type: 'ticker';
  symbol: string;
  price: number;
  change24h: number;
}

export type WSMessage = WSCandleUpdate | WSTickerUpdate;

// Interval mapping
export const INTERVAL_MAP: Record<string, string> = {
  M1: '1m', M3: '3m', M5: '5m', M15: '15m', M30: '30m',
  H1: '1h', H2: '2h', H4: '4h', H6: '6h', H8: '8h', H12: '12h',
  D1: '1d', D3: '3d', W1: '1w', '1M': '1M',
};

export const SYMBOLS: SymbolInfo[] = [
  { value: 'BTCUSDT', label: 'BTC', icon: '₿' },
  { value: 'ETHUSDT', label: 'ETH', icon: 'Ξ' },
  { value: 'XAUUSDT', label: 'XAU (Vàng)', icon: '🥇' },
  { value: 'BNBUSDT', label: 'BNB', icon: '◆' },
  { value: 'SOLUSDT', label: 'SOL', icon: '◎' },
  { value: 'XRPUSDT', label: 'XRP', icon: '✕' },
  { value: 'ADAUSDT', label: 'ADA', icon: '◇' },
  { value: 'LINKUSDT', label: 'LINK', icon: '⬡' },
  { value: 'DOGEUSDT', label: 'DOGE', icon: '🐕' },
];
