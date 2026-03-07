import type { Candle, Ticker24h, OrderBookData, FundingRateData, OpenInterestData, LongShortRatio, TakerVolume, MarkPriceData, OIHistory } from './types';
import { logger } from './logger';
import { fetchXauCandles } from './xau';

const BINANCE_SPOT = 'https://api.binance.com/api/v3';
const BINANCE_FUTURES = 'https://fapi.binance.com/fapi/v1';
const BINANCE_FDATA = 'https://fapi.binance.com';

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Binance API ${res.status}: ${url}`);
  return res.json() as Promise<T>;
}

export async function fetchCandles(symbol: string, interval: string, limit = 500, market: 'spot' | 'futures' = 'futures'): Promise<Candle[]> {
  if (symbol.toUpperCase() === 'XAUUSDT') {
    return fetchXauCandles(interval, limit);
  }

  const base = market === 'futures' ? BINANCE_FUTURES : BINANCE_SPOT;
  const url = `${base}/klines?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&limit=${limit}`;
  const data = await fetchJSON<unknown[][]>(url);
  return data.map((k) => ({
    time: Math.floor((k[0] as number) / 1000),
    open: parseFloat(k[1] as string),
    high: parseFloat(k[2] as string),
    low: parseFloat(k[3] as string),
    close: parseFloat(k[4] as string),
    volume: parseFloat(k[5] as string),
  }));
}

export async function fetchTicker24h(symbol: string): Promise<Ticker24h> {
  const url = `${BINANCE_SPOT}/ticker/24hr?symbol=${encodeURIComponent(symbol)}`;
  const d = await fetchJSON<Record<string, string>>(url);
  return {
    priceChange: parseFloat(d.priceChange),
    priceChangePercent: parseFloat(d.priceChangePercent),
    highPrice: parseFloat(d.highPrice),
    lowPrice: parseFloat(d.lowPrice),
    volume: parseFloat(d.volume),
    quoteVolume: parseFloat(d.quoteVolume),
    weightedAvgPrice: parseFloat(d.weightedAvgPrice),
  };
}

export async function fetchOrderBook(symbol: string, limit = 20): Promise<OrderBookData> {
  const url = `${BINANCE_SPOT}/depth?symbol=${encodeURIComponent(symbol)}&limit=${limit}`;
  const d = await fetchJSON<{ bids: string[][]; asks: string[][] }>(url);

  const bids = d.bids.map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q) }));
  const asks = d.asks.map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q) }));
  const bidTotal = bids.reduce((s, b) => s + b.qty, 0);
  const askTotal = asks.reduce((s, a) => s + a.qty, 0);
  const imbalance = bidTotal + askTotal > 0 ? (bidTotal - askTotal) / (bidTotal + askTotal) : 0;

  const avgQty = (bidTotal + askTotal) / (bids.length + asks.length);
  const strongBidZones = bids.filter(b => b.qty > avgQty * 3);
  const strongAskZones = asks.filter(a => a.qty > avgQty * 3);

  return { bids, asks, bidTotal, askTotal, imbalance, strongBidZones, strongAskZones };
}

export async function fetchFundingRate(symbol: string): Promise<FundingRateData> {
  const url = `${BINANCE_FUTURES}/fundingRate?symbol=${encodeURIComponent(symbol)}&limit=1`;
  const data = await fetchJSON<{ fundingRate: string; fundingTime: number }[]>(url);
  if (data.length === 0) return { fundingRate: 0, nextFundingTime: 0, bias: 'NEUTRAL' };
  const fr = parseFloat(data[0].fundingRate);
  return {
    fundingRate: fr,
    nextFundingTime: data[0].fundingTime,
    bias: fr > 0.001 ? 'LONG_SQUEEZE' : fr < -0.001 ? 'SHORT_SQUEEZE' : 'NEUTRAL',
  };
}

export async function fetchOpenInterest(symbol: string): Promise<OpenInterestData> {
  const url = `${BINANCE_FUTURES}/openInterest?symbol=${encodeURIComponent(symbol)}`;
  const d = await fetchJSON<{ openInterest: string; symbol: string }>(url);
  return { openInterest: parseFloat(d.openInterest), symbol: d.symbol };
}

export async function fetchTopTraderLSRatio(symbol: string): Promise<LongShortRatio[]> {
  const url = `${BINANCE_FDATA}/futures/data/topLongShortAccountRatio?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
  const data = await fetchJSON<{ longAccount: string; shortAccount: string; longShortRatio: string; timestamp: number }[]>(url);
  return data.map(d => ({
    longAccount: parseFloat(d.longAccount),
    shortAccount: parseFloat(d.shortAccount),
    longShortRatio: parseFloat(d.longShortRatio),
    timestamp: d.timestamp,
  }));
}

export async function fetchGlobalLSRatio(symbol: string): Promise<LongShortRatio[]> {
  const url = `${BINANCE_FDATA}/futures/data/globalLongShortAccountRatio?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
  const data = await fetchJSON<{ longAccount: string; shortAccount: string; longShortRatio: string; timestamp: number }[]>(url);
  return data.map(d => ({
    longAccount: parseFloat(d.longAccount),
    shortAccount: parseFloat(d.shortAccount),
    longShortRatio: parseFloat(d.longShortRatio),
    timestamp: d.timestamp,
  }));
}

export async function fetchTakerVolume(symbol: string): Promise<TakerVolume[]> {
  const url = `${BINANCE_FDATA}/futures/data/takerlongshortRatio?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
  const data = await fetchJSON<{ buySellRatio: string; buyVol: string; sellVol: string; timestamp: number }[]>(url);
  return data.map(d => ({
    buySellRatio: parseFloat(d.buySellRatio),
    buyVol: parseFloat(d.buyVol),
    sellVol: parseFloat(d.sellVol),
    timestamp: d.timestamp,
  }));
}

export async function fetchMarkPrice(symbol: string): Promise<MarkPriceData> {
  const url = `${BINANCE_FUTURES}/premiumIndex?symbol=${encodeURIComponent(symbol)}`;
  const d = await fetchJSON<Record<string, string | number>>(url);
  const markPrice = parseFloat(d.markPrice as string);
  const indexPrice = parseFloat(d.indexPrice as string);
  return {
    markPrice,
    indexPrice,
    lastFundingRate: parseFloat(d.lastFundingRate as string),
    nextFundingTime: d.nextFundingTime as number,
    interestRate: parseFloat(d.interestRate as string),
    premium: markPrice - indexPrice,
    premiumPct: indexPrice > 0 ? ((markPrice - indexPrice) / indexPrice) * 100 : 0,
  };
}

export async function fetchOIHistory(symbol: string): Promise<OIHistory[]> {
  const url = `${BINANCE_FDATA}/futures/data/openInterestHist?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
  const data = await fetchJSON<{ sumOpenInterest: string; sumOpenInterestValue: string; timestamp: number }[]>(url);
  return data.map(d => ({
    sumOpenInterest: parseFloat(d.sumOpenInterest),
    sumOpenInterestValue: parseFloat(d.sumOpenInterestValue),
    timestamp: d.timestamp,
  }));
}
