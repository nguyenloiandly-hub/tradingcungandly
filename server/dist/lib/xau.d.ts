import type { Candle } from './types';
export declare function fetchXauCandles(interval: string, limit?: number): Promise<Candle[]>;
