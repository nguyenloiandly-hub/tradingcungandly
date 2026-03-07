import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

const SYMBOLS = [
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

const TIMEFRAMES = ['M1', 'M3', 'M5', 'M15', 'M30', 'H1', 'H2', 'H4', 'H6', 'H8', 'H12', 'D1', 'D3', 'W1', '1M'];

export async function symbolsRoute(app: FastifyInstance) {
  app.get('/api/symbols', async () => {
    return { symbols: SYMBOLS, timeframes: TIMEFRAMES };
  });
}
