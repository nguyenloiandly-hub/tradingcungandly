export interface NormalizedNewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  body: string;
  publishedOn: number;
  categories: string;
}

export interface NewsFetchResult {
  provider: 'MarketAux' | 'GNews' | 'CryptoCompare';
  news: NormalizedNewsItem[];
}

interface NewsAssetConfig {
  cryptoCompareCategory: string;
  marketauxSymbols: string[];
  gnewsQuery: string;
  labels: string[];
}

const NEWS_ASSET_CONFIG: Record<string, NewsAssetConfig> = {
  BTCUSDT: {
    cryptoCompareCategory: 'BTC|Bitcoin',
    marketauxSymbols: ['BTC/USD'],
    gnewsQuery: 'Bitcoin OR BTC OR crypto market',
    labels: ['BTC', 'Bitcoin'],
  },
  ETHUSDT: {
    cryptoCompareCategory: 'ETH|Ethereum',
    marketauxSymbols: ['ETH/USD'],
    gnewsQuery: 'Ethereum OR ETH OR crypto market',
    labels: ['ETH', 'Ethereum'],
  },
  BNBUSDT: {
    cryptoCompareCategory: 'BNB|Binance',
    marketauxSymbols: ['BNB/USD'],
    gnewsQuery: 'BNB OR Binance Coin OR Binance',
    labels: ['BNB', 'Binance'],
  },
  SOLUSDT: {
    cryptoCompareCategory: 'SOL|Solana',
    marketauxSymbols: ['SOL/USD'],
    gnewsQuery: 'Solana OR SOL crypto',
    labels: ['SOL', 'Solana'],
  },
  XRPUSDT: {
    cryptoCompareCategory: 'XRP|Ripple',
    marketauxSymbols: ['XRP/USD'],
    gnewsQuery: 'XRP OR Ripple crypto',
    labels: ['XRP', 'Ripple'],
  },
  DOGEUSDT: {
    cryptoCompareCategory: 'DOGE|Dogecoin',
    marketauxSymbols: ['DOGE/USD'],
    gnewsQuery: 'Dogecoin OR DOGE crypto',
    labels: ['DOGE', 'Dogecoin'],
  },
  ADAUSDT: {
    cryptoCompareCategory: 'ADA|Cardano',
    marketauxSymbols: ['ADA/USD'],
    gnewsQuery: 'Cardano OR ADA crypto',
    labels: ['ADA', 'Cardano'],
  },
  LINKUSDT: {
    cryptoCompareCategory: 'LINK|Chainlink',
    marketauxSymbols: ['LINK/USD'],
    gnewsQuery: 'Chainlink OR LINK crypto',
    labels: ['LINK', 'Chainlink'],
  },
  XAUUSDT: {
    cryptoCompareCategory: 'Gold|XAUUSDT',
    marketauxSymbols: ['XAU/USD'],
    gnewsQuery: 'gold OR XAU OR bullion OR precious metals',
    labels: ['Gold', 'XAU', 'bullion'],
  },
};

const DEFAULT_NEWS_CONFIG: NewsAssetConfig = {
  cryptoCompareCategory: 'BTC|Bitcoin',
  marketauxSymbols: ['BTC/USD'],
  gnewsQuery: 'crypto market',
  labels: ['BTC', 'Bitcoin'],
};

async function fetchJSON<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${url}`);
  }
  return response.json() as Promise<T>;
}

function getNewsConfig(symbol: string) {
  return NEWS_ASSET_CONFIG[symbol.toUpperCase()] || DEFAULT_NEWS_CONFIG;
}

function normalizeTimestamp(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 10_000_000_000 ? Math.floor(value / 1000) : value;
  }

  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) {
      return Math.floor(parsed / 1000);
    }
  }

  return Math.floor(Date.now() / 1000);
}

function normalizeCategories(input: string | undefined, config: NewsAssetConfig): string {
  if (input && input.trim()) {
    return input;
  }
  return config.cryptoCompareCategory;
}

function buildFilterTerms(categories: string | undefined, config: NewsAssetConfig): string[] {
  const raw = (categories || config.cryptoCompareCategory)
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

  return raw.length > 0 ? raw : config.labels;
}

function filterNewsItems(items: NormalizedNewsItem[], categories: string | undefined, config: NewsAssetConfig) {
  if (!categories) {
    return items;
  }

  const terms = buildFilterTerms(categories, config).map((term) => term.toLowerCase());
  return items.filter((item) => {
    const haystack = `${item.title} ${item.body} ${item.categories} ${item.source}`.toLowerCase();
    return terms.some((term) => haystack.includes(term));
  });
}

async function fetchMarketAuxNews(symbol: string, categories: string | undefined, apiKey: string): Promise<NormalizedNewsItem[]> {
  const config = getNewsConfig(symbol);
  const url = new URL('https://api.marketaux.com/v1/news/all');
  url.searchParams.set('api_token', apiKey);
  url.searchParams.set('language', 'en');
  url.searchParams.set('filter_entities', 'true');
  url.searchParams.set('limit', '12');
  url.searchParams.set('sort', 'published_desc');
  url.searchParams.set('symbols', config.marketauxSymbols.join(','));

  const payload = await fetchJSON<{ data?: any[] }>(url.toString());
  const items = (payload.data || []).map((item) => ({
    id: String(item.uuid || item.id || item.url),
    title: item.title || '',
    url: item.url || '#',
    source: item.source || item.source_name || item.source_domain || 'MarketAux',
    body: String(item.description || item.snippet || '').slice(0, 200),
    publishedOn: normalizeTimestamp(item.published_at || item.publishedAt || item.published_on),
    categories: item.entities
      ?.map((entity: any) => entity.symbol || entity.name)
      .filter(Boolean)
      .slice(0, 4)
      .join('|') || normalizeCategories(categories, config),
  }));

  return filterNewsItems(items, categories, config);
}

async function fetchGNews(symbol: string, categories: string | undefined, apiKey: string): Promise<NormalizedNewsItem[]> {
  const config = getNewsConfig(symbol);
  const url = new URL('https://gnews.io/api/v4/search');
  url.searchParams.set('q', categories || config.gnewsQuery);
  url.searchParams.set('lang', 'en');
  url.searchParams.set('max', '12');
  url.searchParams.set('sortby', 'publishedAt');
  url.searchParams.set('apikey', apiKey);

  const payload = await fetchJSON<{ articles?: any[] }>(url.toString());
  const items = (payload.articles || []).map((item) => ({
    id: String(item.url || item.title),
    title: item.title || '',
    url: item.url || '#',
    source: item.source?.name || 'GNews',
    body: String(item.description || item.content || '').slice(0, 200),
    publishedOn: normalizeTimestamp(item.publishedAt),
    categories: normalizeCategories(categories, config),
  }));

  return filterNewsItems(items, categories, config);
}

async function fetchCryptoCompareNews(symbol: string, categories: string | undefined): Promise<NormalizedNewsItem[]> {
  const config = getNewsConfig(symbol);
  const categoryString = normalizeCategories(categories, config);
  const url = `https://min-api.cryptocompare.com/data/v2/news/?lang=EN&categories=${encodeURIComponent(categoryString)}&excludeCategories=Sponsored`;
  const payload = await fetchJSON<{ Data?: any[] }>(url);
  return (payload.Data || []).slice(0, 12).map((item) => ({
    id: String(item.id),
    title: item.title || '',
    url: item.url || '#',
    source: item.source_info?.name || item.source || 'CryptoCompare',
    body: String(item.body || '').slice(0, 200),
    publishedOn: normalizeTimestamp(item.published_on),
    categories: item.categories || categoryString,
  }));
}

export async function fetchNews(symbol: string, categories?: string): Promise<NewsFetchResult> {
  const marketAuxKey = process.env.MARKETAUX_API_KEY;
  const gnewsKey = process.env.GNEWS_API_KEY;

  if (marketAuxKey) {
    try {
      const news = await fetchMarketAuxNews(symbol, categories, marketAuxKey);
      if (news.length > 0) {
        return { provider: 'MarketAux', news };
      }
    } catch {
      // Fall through to the next provider.
    }
  }

  if (gnewsKey) {
    try {
      const news = await fetchGNews(symbol, categories, gnewsKey);
      if (news.length > 0) {
        return { provider: 'GNews', news };
      }
    } catch {
      // Fall through to the next provider.
    }
  }

  const news = await fetchCryptoCompareNews(symbol, categories);
  return { provider: 'CryptoCompare', news };
}