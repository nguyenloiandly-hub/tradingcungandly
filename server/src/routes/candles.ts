import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { INTERVAL_MAP } from '../lib/types';
import { fetchCandles } from '../lib/binance';

const candleQuerySchema = z.object({
  symbol: z.string().default('BTCUSDT'),
  tf: z.string().default('5m'),
  limit: z.coerce.number().min(1).max(1000).default(500),
  market: z.enum(['spot', 'futures']).default('futures'),
});

export async function candlesRoute(app: FastifyInstance) {
  app.get('/api/market/candles', async (req) => {
    const query = candleQuerySchema.parse(req.query);
    // Map display TF (M5) to Binance interval (5m) if needed
    const interval = INTERVAL_MAP[query.tf] ?? query.tf;
    const candles = await fetchCandles(query.symbol, interval, query.limit, query.market);
    return { candles, symbol: query.symbol, timeframe: query.tf, count: candles.length };
  });
}
