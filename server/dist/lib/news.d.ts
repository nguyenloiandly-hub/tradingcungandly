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
export declare function fetchNews(symbol: string, categories?: string): Promise<NewsFetchResult>;
