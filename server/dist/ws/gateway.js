import WebSocket from 'ws';
import { INTERVAL_MAP } from '../lib/types';
import { logger } from '../lib/logger';
const BINANCE_FUTURES_WS = 'wss://fstream.binance.com/ws';
const BINANCE_SPOT_WS = 'wss://stream.binance.com:9443/ws';
// Track upstream Binance WS connections to reuse across clients
const upstreamConnections = new Map();
function getStreamKey(symbol, interval, market) {
    return `${market}:${symbol.toLowerCase()}@kline_${interval}`;
}
function ensureUpstream(symbol, interval, market, onMessage) {
    const key = getStreamKey(symbol, interval, market);
    const existing = upstreamConnections.get(key);
    if (existing && existing.ws.readyState === WebSocket.OPEN) {
        existing.refCount++;
        return key;
    }
    const base = market === 'futures' ? BINANCE_FUTURES_WS : BINANCE_SPOT_WS;
    const url = `${base}/${symbol.toLowerCase()}@kline_${interval}`;
    const ws = new WebSocket(url);
    ws.on('message', (raw) => onMessage(raw.toString()));
    ws.on('error', (err) => logger.error({ key, err: err.message }, 'Upstream WS error'));
    ws.on('close', () => {
        logger.info({ key }, 'Upstream WS closed');
        upstreamConnections.delete(key);
    });
    upstreamConnections.set(key, { ws, clients: new Set(), refCount: 1 });
    return key;
}
function releaseUpstream(key) {
    const conn = upstreamConnections.get(key);
    if (!conn)
        return;
    conn.refCount--;
    if (conn.refCount <= 0) {
        conn.ws.close();
        upstreamConnections.delete(key);
    }
}
export async function wsGateway(app) {
    app.get('/ws', { websocket: true }, (socket, req) => {
        const url = new URL(req.url ?? '', 'http://localhost');
        const symbol = (url.searchParams.get('symbol') ?? 'BTCUSDT').toUpperCase();
        const tf = url.searchParams.get('tf') ?? 'M5';
        const market = (url.searchParams.get('market') ?? 'futures');
        const interval = INTERVAL_MAP[tf] ?? tf;
        logger.info({ symbol, tf, market }, 'WS client connected');
        const key = ensureUpstream(symbol, interval, market, (data) => {
            try {
                const msg = JSON.parse(data);
                if (msg.k) {
                    const k = msg.k;
                    const candle = {
                        time: Math.floor(k.t / 1000),
                        open: parseFloat(k.o),
                        high: parseFloat(k.h),
                        low: parseFloat(k.l),
                        close: parseFloat(k.c),
                        volume: parseFloat(k.v),
                    };
                    const outMsg = JSON.stringify({
                        type: 'candle',
                        symbol,
                        timeframe: tf,
                        candle,
                        isClosed: k.x,
                    });
                    if (socket.readyState === WebSocket.OPEN) {
                        socket.send(outMsg);
                    }
                }
            }
            catch {
                // skip malformed messages
            }
        });
        const conn = upstreamConnections.get(key);
        if (conn)
            conn.clients.add(socket);
        socket.on('close', () => {
            logger.info({ symbol, tf }, 'WS client disconnected');
            const c = upstreamConnections.get(key);
            if (c)
                c.clients.delete(socket);
            releaseUpstream(key);
        });
    });
}
//# sourceMappingURL=gateway.js.map