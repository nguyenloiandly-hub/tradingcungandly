import { z } from 'zod';
import { fetchNews } from '../lib/news';
const SYMBOL_CATEGORIES = {
    BTCUSDT: 'BTC|Bitcoin',
    ETHUSDT: 'ETH|Ethereum',
    BNBUSDT: 'BNB|Binance',
    SOLUSDT: 'SOL|Solana',
    XRPUSDT: 'XRP|Ripple',
    DOGEUSDT: 'DOGE|Dogecoin',
    ADAUSDT: 'ADA|Cardano',
    LINKUSDT: 'LINK|Chainlink',
    XAUUSDT: 'Gold|XAUUSDT',
};
const newsQuerySchema = z.object({
    symbol: z.string().default('BTCUSDT'),
    categories: z.string().optional(),
});
export async function newsRoute(app) {
    app.get('/api/news', async (req) => {
        const query = newsQuerySchema.parse(req.query);
        const categories = query.categories || SYMBOL_CATEGORIES[query.symbol] || 'BTC';
        const result = await fetchNews(query.symbol, categories);
        return { news: result.news, provider: result.provider, symbol: query.symbol };
    });
}
//# sourceMappingURL=news.js.map