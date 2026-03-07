import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { INTERVAL_MAP } from '../lib/types';
import { fetchCandles } from '../lib/binance';
import { getSentiment } from '../lib/tradingCalc';

const sentimentQuerySchema = z.object({
  symbol: z.string().default('BTCUSDT'),
  tf: z.string().default('5m'),
});

export async function sentimentRoute(app: FastifyInstance) {
  app.get('/api/sentiment', async (req) => {
    const query = sentimentQuerySchema.parse(req.query);
    const interval = INTERVAL_MAP[query.tf] ?? query.tf;
    const candles = await fetchCandles(query.symbol, interval, 100, 'futures');
    const sentiment = getSentiment(candles);
    return { ...sentiment, symbol: query.symbol, timeframe: query.tf };
  });
}
