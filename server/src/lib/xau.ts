import type { Candle } from './types';

const YAHOO_CHART = 'https://query1.finance.yahoo.com/v8/finance/chart';
const YAHOO_GOLD_SYMBOL = 'GC=F';

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
    error?: { description?: string } | null;
  };
}

interface YahooIntervalPlan {
  interval: string;
  range: string;
  aggregateHours?: number;
}

const XAU_INTERVAL_PLAN: Record<string, YahooIntervalPlan> = {
  '1m': { interval: '1m', range: '7d' },
  '5m': { interval: '5m', range: '1mo' },
  '15m': { interval: '15m', range: '1mo' },
  '30m': { interval: '30m', range: '1mo' },
  '1h': { interval: '60m', range: '3mo' },
  '2h': { interval: '60m', range: '3mo', aggregateHours: 2 },
  '4h': { interval: '60m', range: '6mo', aggregateHours: 4 },
  '6h': { interval: '60m', range: '6mo', aggregateHours: 6 },
  '8h': { interval: '60m', range: '6mo', aggregateHours: 8 },
  '12h': { interval: '60m', range: '1y', aggregateHours: 12 },
  '1d': { interval: '1d', range: '2y' },
};

async function fetchYahooJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 TradecungAndly/1.0',
      accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Yahoo Finance API ${response.status}: ${url}`);
  }

  return response.json() as Promise<T>;
}

function normalizeYahooCandles(payload: YahooChartResponse): Candle[] {
  const result = payload.chart?.result?.[0];
  const quote = result?.indicators?.quote?.[0];
  const timestamps = result?.timestamp ?? [];
  const opens = quote?.open ?? [];
  const highs = quote?.high ?? [];
  const lows = quote?.low ?? [];
  const closes = quote?.close ?? [];
  const volumes = quote?.volume ?? [];

  const candles: Candle[] = [];

  for (let index = 0; index < timestamps.length; index += 1) {
    const open = opens[index];
    const high = highs[index];
    const low = lows[index];
    const close = closes[index];

    if (
      timestamps[index] == null ||
      open == null ||
      high == null ||
      low == null ||
      close == null
    ) {
      continue;
    }

    candles.push({
      time: timestamps[index],
      open,
      high,
      low,
      close,
      volume: volumes[index] ?? 0,
    });
  }

  return candles;
}

function aggregateCandlesByHours(candles: Candle[], hours: number): Candle[] {
  if (hours <= 1) {
    return candles;
  }

  const bucketSeconds = hours * 3600;
  const grouped = new Map<number, Candle[]>();

  for (const candle of candles) {
    const bucket = Math.floor(candle.time / bucketSeconds) * bucketSeconds;
    const existing = grouped.get(bucket) ?? [];
    existing.push(candle);
    grouped.set(bucket, existing);
  }

  return [...grouped.entries()]
    .sort((left, right) => left[0] - right[0])
    .map(([bucket, bucketCandles]) => {
      const sorted = bucketCandles.sort((left, right) => left.time - right.time);
      return {
        time: bucket,
        open: sorted[0].open,
        high: Math.max(...sorted.map((candle) => candle.high)),
        low: Math.min(...sorted.map((candle) => candle.low)),
        close: sorted[sorted.length - 1].close,
        volume: sorted.reduce((sum, candle) => sum + candle.volume, 0),
      } satisfies Candle;
    });
}

export async function fetchXauCandles(interval: string, limit = 500): Promise<Candle[]> {
  const plan = XAU_INTERVAL_PLAN[interval];

  if (!plan) {
    throw new Error(`XAU interval ${interval} hien chua duoc ho tro.`);
  }

  const url = `${YAHOO_CHART}/${encodeURIComponent(YAHOO_GOLD_SYMBOL)}?interval=${encodeURIComponent(plan.interval)}&range=${encodeURIComponent(plan.range)}&includePrePost=false&events=history`;
  const payload = await fetchYahooJson<YahooChartResponse>(url);

  if (payload.chart?.error) {
    throw new Error(payload.chart.error.description || 'Yahoo Finance khong tra du lieu XAU.');
  }

  const normalized = normalizeYahooCandles(payload);
  const aggregated = plan.aggregateHours ? aggregateCandlesByHours(normalized, plan.aggregateHours) : normalized;

  return aggregated.slice(-limit);
}