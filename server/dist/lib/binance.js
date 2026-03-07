import { fetchXauCandles } from './xau';
const BINANCE_SPOT = 'https://api.binance.com/api/v3';
const BINANCE_FUTURES = 'https://fapi.binance.com/fapi/v1';
const BINANCE_FDATA = 'https://fapi.binance.com';
async function fetchJSON(url) {
    const res = await fetch(url);
    if (!res.ok)
        throw new Error(`Binance API ${res.status}: ${url}`);
    return res.json();
}
export async function fetchCandles(symbol, interval, limit = 500, market = 'futures') {
    if (symbol.toUpperCase() === 'XAUUSDT') {
        return fetchXauCandles(interval, limit);
    }
    const base = market === 'futures' ? BINANCE_FUTURES : BINANCE_SPOT;
    const url = `${base}/klines?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&limit=${limit}`;
    const data = await fetchJSON(url);
    return data.map((k) => ({
        time: Math.floor(k[0] / 1000),
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
    }));
}
export async function fetchTicker24h(symbol) {
    const url = `${BINANCE_SPOT}/ticker/24hr?symbol=${encodeURIComponent(symbol)}`;
    const d = await fetchJSON(url);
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
export async function fetchOrderBook(symbol, limit = 20) {
    const url = `${BINANCE_SPOT}/depth?symbol=${encodeURIComponent(symbol)}&limit=${limit}`;
    const d = await fetchJSON(url);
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
export async function fetchFundingRate(symbol) {
    const url = `${BINANCE_FUTURES}/fundingRate?symbol=${encodeURIComponent(symbol)}&limit=1`;
    const data = await fetchJSON(url);
    if (data.length === 0)
        return { fundingRate: 0, nextFundingTime: 0, bias: 'NEUTRAL' };
    const fr = parseFloat(data[0].fundingRate);
    return {
        fundingRate: fr,
        nextFundingTime: data[0].fundingTime,
        bias: fr > 0.001 ? 'LONG_SQUEEZE' : fr < -0.001 ? 'SHORT_SQUEEZE' : 'NEUTRAL',
    };
}
export async function fetchOpenInterest(symbol) {
    const url = `${BINANCE_FUTURES}/openInterest?symbol=${encodeURIComponent(symbol)}`;
    const d = await fetchJSON(url);
    return { openInterest: parseFloat(d.openInterest), symbol: d.symbol };
}
export async function fetchTopTraderLSRatio(symbol) {
    const url = `${BINANCE_FDATA}/futures/data/topLongShortAccountRatio?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
    const data = await fetchJSON(url);
    return data.map(d => ({
        longAccount: parseFloat(d.longAccount),
        shortAccount: parseFloat(d.shortAccount),
        longShortRatio: parseFloat(d.longShortRatio),
        timestamp: d.timestamp,
    }));
}
export async function fetchGlobalLSRatio(symbol) {
    const url = `${BINANCE_FDATA}/futures/data/globalLongShortAccountRatio?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
    const data = await fetchJSON(url);
    return data.map(d => ({
        longAccount: parseFloat(d.longAccount),
        shortAccount: parseFloat(d.shortAccount),
        longShortRatio: parseFloat(d.longShortRatio),
        timestamp: d.timestamp,
    }));
}
export async function fetchTakerVolume(symbol) {
    const url = `${BINANCE_FDATA}/futures/data/takerlongshortRatio?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
    const data = await fetchJSON(url);
    return data.map(d => ({
        buySellRatio: parseFloat(d.buySellRatio),
        buyVol: parseFloat(d.buyVol),
        sellVol: parseFloat(d.sellVol),
        timestamp: d.timestamp,
    }));
}
export async function fetchMarkPrice(symbol) {
    const url = `${BINANCE_FUTURES}/premiumIndex?symbol=${encodeURIComponent(symbol)}`;
    const d = await fetchJSON(url);
    const markPrice = parseFloat(d.markPrice);
    const indexPrice = parseFloat(d.indexPrice);
    return {
        markPrice,
        indexPrice,
        lastFundingRate: parseFloat(d.lastFundingRate),
        nextFundingTime: d.nextFundingTime,
        interestRate: parseFloat(d.interestRate),
        premium: markPrice - indexPrice,
        premiumPct: indexPrice > 0 ? ((markPrice - indexPrice) / indexPrice) * 100 : 0,
    };
}
export async function fetchOIHistory(symbol) {
    const url = `${BINANCE_FDATA}/futures/data/openInterestHist?symbol=${encodeURIComponent(symbol)}&period=5m&limit=30`;
    const data = await fetchJSON(url);
    return data.map(d => ({
        sumOpenInterest: parseFloat(d.sumOpenInterest),
        sumOpenInterestValue: parseFloat(d.sumOpenInterestValue),
        timestamp: d.timestamp,
    }));
}
//# sourceMappingURL=binance.js.map