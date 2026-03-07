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
    swings: {
        type: 'HH' | 'HL' | 'LH' | 'LL' | 'SH' | 'SL';
        price: number;
        index: number;
    }[];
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
    strongBidZones: {
        price: number;
        qty: number;
    }[];
    strongAskZones: {
        price: number;
        qty: number;
    }[];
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
export interface SymbolInfo {
    value: string;
    label: string;
    icon: string;
}
export declare const INTERVAL_MAP: Record<string, string>;
export declare const SYMBOLS: SymbolInfo[];
