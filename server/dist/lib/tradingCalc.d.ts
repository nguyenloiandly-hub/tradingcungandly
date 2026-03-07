import type { Candle, PivotLevels, CandlePattern, Signal, PriceAlert, TrendLine, MarketStructureResult } from './types';
export declare function calculateATR(candles: Candle[], period?: number): number;
export declare function calculateEMA(candles: Candle[], period: number): number[];
export declare function calculateRSI(candles: Candle[], period?: number): number[];
export declare function calculateMACD(candles: Candle[]): {
    macd: number[];
    signal: number[];
    histogram: number[];
};
export declare function calculatePivots(candles: Candle[]): PivotLevels;
export declare function detectPatterns(candles: Candle[]): CandlePattern[];
export declare function detectMarketStructure(candles: Candle[]): MarketStructureResult;
export declare function generateSignals(candles: Candle[], pivots: PivotLevels): Signal[];
export declare function generateAlerts(candles: Candle[], pivots: PivotLevels, patterns: CandlePattern[]): PriceAlert[];
export declare function generateTrendLines(candles: Candle[]): TrendLine[];
export declare function getSentiment(candles: Candle[]): {
    bullPct: number;
    bearPct: number;
};
