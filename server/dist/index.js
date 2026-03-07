import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { loadConfig } from './config';
import { logger } from './lib/logger';
import { symbolsRoute } from './routes/symbols';
import { candlesRoute } from './routes/candles';
import { analysisRoute } from './routes/analysis';
import { newsRoute } from './routes/news';
import { sentimentRoute } from './routes/sentiment';
import { marketDataRoute } from './routes/marketData';
import { wsGateway } from './ws/gateway';
async function main() {
    const config = loadConfig();
    const app = Fastify({
        logger: false, // we use our own pino logger
    });
    // CORS
    await app.register(cors, {
        origin: config.CORS_ORIGIN.split(','),
        methods: ['GET'],
    });
    // WebSocket
    await app.register(websocket);
    // Health check
    app.get('/health', async () => ({ status: 'ok', uptime: process.uptime() }));
    // Register routes
    await symbolsRoute(app);
    await candlesRoute(app);
    await analysisRoute(app);
    await newsRoute(app);
    await sentimentRoute(app);
    await marketDataRoute(app);
    await wsGateway(app);
    // Start
    await app.listen({ port: config.PORT, host: config.HOST });
    logger.info(`Server running at http://${config.HOST}:${config.PORT}`);
    logger.info(`WebSocket at ws://${config.HOST}:${config.PORT}/ws`);
    logger.info('API endpoints:');
    logger.info('  GET /api/symbols');
    logger.info('  GET /api/market/candles?symbol=BTCUSDT&tf=5m');
    logger.info('  GET /api/market/data?symbol=BTCUSDT');
    logger.info('  GET /api/market/futures?symbol=BTCUSDT');
    logger.info('  GET /api/analysis/overview?symbol=BTCUSDT&tf=5m');
    logger.info('  GET /api/analysis/signals?symbol=BTCUSDT&tf=5m');
    logger.info('  GET /api/analysis/zones?symbol=BTCUSDT&tf=5m');
    logger.info('  GET /api/analysis/trendlines?symbol=BTCUSDT&tf=5m');
    logger.info('  GET /api/analysis/timeframes?symbol=BTCUSDT&base=5m');
    logger.info('  GET /api/news?symbol=BTCUSDT');
    logger.info('  GET /api/sentiment?symbol=BTCUSDT&tf=5m');
    logger.info('  WS  /ws?symbol=BTCUSDT&tf=M5&market=futures');
}
main().catch((err) => {
    logger.error(err, 'Failed to start server');
    process.exit(1);
});
//# sourceMappingURL=index.js.map