import { z } from 'zod';
import { fetchTicker24h, fetchOrderBook, fetchFundingRate, fetchOpenInterest, fetchTopTraderLSRatio, fetchGlobalLSRatio, fetchTakerVolume, fetchMarkPrice, fetchOIHistory, } from '../lib/binance';
const marketQuerySchema = z.object({
    symbol: z.string().default('BTCUSDT'),
});
export async function marketDataRoute(app) {
    app.get('/api/market/data', async (req) => {
        const query = marketQuerySchema.parse(req.query);
        const [ticker24h, orderBook, fundingRate, openInterest] = await Promise.allSettled([
            fetchTicker24h(query.symbol),
            fetchOrderBook(query.symbol),
            fetchFundingRate(query.symbol),
            fetchOpenInterest(query.symbol),
        ]);
        return {
            ticker24h: ticker24h.status === 'fulfilled' ? ticker24h.value : null,
            orderBook: orderBook.status === 'fulfilled' ? orderBook.value : null,
            fundingRate: fundingRate.status === 'fulfilled' ? fundingRate.value : null,
            openInterest: openInterest.status === 'fulfilled' ? openInterest.value : null,
        };
    });
    app.get('/api/market/futures', async (req) => {
        const query = marketQuerySchema.parse(req.query);
        const [topLSR, globalLSR, takerVol, markPrice, oiHistory] = await Promise.allSettled([
            fetchTopTraderLSRatio(query.symbol),
            fetchGlobalLSRatio(query.symbol),
            fetchTakerVolume(query.symbol),
            fetchMarkPrice(query.symbol),
            fetchOIHistory(query.symbol),
        ]);
        return {
            topTraderLSRatio: topLSR.status === 'fulfilled' ? topLSR.value : [],
            globalLSRatio: globalLSR.status === 'fulfilled' ? globalLSR.value : [],
            takerVolume: takerVol.status === 'fulfilled' ? takerVol.value : [],
            markPrice: markPrice.status === 'fulfilled' ? markPrice.value : null,
            oiHistory: oiHistory.status === 'fulfilled' ? oiHistory.value : [],
        };
    });
}
//# sourceMappingURL=marketData.js.map