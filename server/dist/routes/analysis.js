import { z } from 'zod';
import { INTERVAL_MAP } from '../lib/types';
import { fetchCandles } from '../lib/binance';
import { calculatePivots, detectPatterns, generateSignals, generateAlerts, calculateRSI, calculateMACD, generateTrendLines, getSentiment, detectMarketStructure, calculateATR, } from '../lib/tradingCalc';
const analysisQuerySchema = z.object({
    symbol: z.string().default('BTCUSDT'),
    tf: z.string().default('5m'),
    market: z.enum(['spot', 'futures']).default('futures'),
});
export async function analysisRoute(app) {
    // Full overview
    app.get('/api/analysis/overview', async (req) => {
        const query = analysisQuerySchema.parse(req.query);
        const interval = INTERVAL_MAP[query.tf] ?? query.tf;
        const candles = await fetchCandles(query.symbol, interval, 500, query.market);
        if (candles.length === 0)
            return { error: 'No candle data' };
        const pivots = calculatePivots(candles);
        const patterns = detectPatterns(candles);
        const signals = generateSignals(candles, pivots);
        const alerts = generateAlerts(candles, pivots, patterns);
        const rsi = calculateRSI(candles);
        const macd = calculateMACD(candles);
        const trendLines = generateTrendLines(candles);
        const sentiment = getSentiment(candles);
        const marketStructure = candles.length >= 20 ? detectMarketStructure(candles) : null;
        const atr = calculateATR(candles);
        return { pivots, patterns, signals, alerts, rsi, macd, trendLines, sentiment, marketStructure, atr };
    });
    // Signals only
    app.get('/api/analysis/signals', async (req) => {
        const query = analysisQuerySchema.parse(req.query);
        const interval = INTERVAL_MAP[query.tf] ?? query.tf;
        const candles = await fetchCandles(query.symbol, interval, 500, query.market);
        if (candles.length === 0)
            return { signals: [] };
        const pivots = calculatePivots(candles);
        return { signals: generateSignals(candles, pivots) };
    });
    // S/R zones (alerts)
    app.get('/api/analysis/zones', async (req) => {
        const query = analysisQuerySchema.parse(req.query);
        const interval = INTERVAL_MAP[query.tf] ?? query.tf;
        const candles = await fetchCandles(query.symbol, interval, 500, query.market);
        if (candles.length === 0)
            return { zones: [] };
        const pivots = calculatePivots(candles);
        const patterns = detectPatterns(candles);
        return { zones: generateAlerts(candles, pivots, patterns) };
    });
    // Trendlines
    app.get('/api/analysis/trendlines', async (req) => {
        const query = analysisQuerySchema.parse(req.query);
        const interval = INTERVAL_MAP[query.tf] ?? query.tf;
        const candles = await fetchCandles(query.symbol, interval, 500, query.market);
        return { trendLines: generateTrendLines(candles) };
    });
    // Multi-TF analysis
    app.get('/api/analysis/timeframes', async (req) => {
        const query = z.object({
            symbol: z.string().default('BTCUSDT'),
            base: z.string().default('5m'),
        }).parse(req.query);
        const HIGHER_TFS = {
            '1m': ['5m', '15m', '1h'],
            '3m': ['15m', '1h', '4h'],
            '5m': ['15m', '1h', '4h'],
            '15m': ['1h', '4h', '1d'],
            '30m': ['1h', '4h', '1d'],
            '1h': ['4h', '1d', '1w'],
            '2h': ['4h', '1d', '1w'],
            '4h': ['1d', '1w'],
            '1d': ['1w'],
        };
        const baseInterval = INTERVAL_MAP[query.base] ?? query.base;
        const higherTFs = HIGHER_TFS[baseInterval] ?? ['1h', '4h', '1d'];
        const results = await Promise.allSettled(higherTFs.map(async (tf) => {
            const candles = await fetchCandles(query.symbol, tf, 500, 'futures');
            const pivots = calculatePivots(candles);
            const rsi = calculateRSI(candles);
            const macd = calculateMACD(candles);
            const ema9 = candles.length > 0 ? candles.map(c => c.close).reduce((a, b) => a + b, 0) / candles.length : 0;
            const ema21 = ema9; // simplified
            const patterns = detectPatterns(candles);
            const sentiment = getSentiment(candles);
            const lastRSI = rsi[rsi.length - 1] || 50;
            let trend = 'SIDEWAYS';
            if (lastRSI > 55 && macd.histogram[macd.histogram.length - 1] > 0)
                trend = 'UP';
            if (lastRSI < 45 && macd.histogram[macd.histogram.length - 1] < 0)
                trend = 'DOWN';
            return {
                timeframe: tf,
                rsi: lastRSI,
                macdHistogram: macd.histogram[macd.histogram.length - 1] || 0,
                ema9: ema9,
                ema21: ema21,
                trend,
                patterns: patterns.map(p => p.name),
                bullPct: sentiment.bullPct,
            };
        }));
        const timeframes = results
            .filter((r) => r.status === 'fulfilled')
            .map(r => r.value);
        let longScore = 0, shortScore = 0;
        for (const tf of timeframes) {
            const w = tf.timeframe === '1d' || tf.timeframe === '1w' ? 3 : tf.timeframe === '4h' ? 2 : 1;
            if (tf.trend === 'UP')
                longScore += w;
            if (tf.trend === 'DOWN')
                shortScore += w;
        }
        const total = longScore + shortScore || 1;
        const overallBias = longScore > shortScore * 1.3 ? 'LONG' :
            shortScore > longScore * 1.3 ? 'SHORT' : 'NEUTRAL';
        return {
            timeframes,
            overallBias,
            confluenceScore: Math.round((Math.max(longScore, shortScore) / total) * 100),
            htfTrend: overallBias,
            summary: `Multi-TF: ${overallBias} (${timeframes.length} TFs analyzed)`,
        };
    });
}
//# sourceMappingURL=analysis.js.map