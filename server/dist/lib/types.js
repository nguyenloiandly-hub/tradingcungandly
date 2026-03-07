// Re-export shared types locally for the server
// This avoids cross-directory import issues; in a proper monorepo setup,
// these would come from @trading/shared via npm workspaces.
export const INTERVAL_MAP = {
    M1: '1m', M3: '3m', M5: '5m', M15: '15m', M30: '30m',
    H1: '1h', H2: '2h', H4: '4h', H6: '6h', H8: '8h', H12: '12h',
    D1: '1d', D3: '3d', W1: '1w', '1M': '1M',
};
export const SYMBOLS = [
    { value: 'BTCUSDT', label: 'BTC', icon: '₿' },
    { value: 'ETHUSDT', label: 'ETH', icon: 'Ξ' },
    { value: 'XAUUSDT', label: 'XAU (Vàng)', icon: '🥇' },
    { value: 'BNBUSDT', label: 'BNB', icon: '◆' },
    { value: 'SOLUSDT', label: 'SOL', icon: '◎' },
    { value: 'XRPUSDT', label: 'XRP', icon: '✕' },
    { value: 'ADAUSDT', label: 'ADA', icon: '◇' },
    { value: 'LINKUSDT', label: 'LINK', icon: '⬡' },
    { value: 'DOGEUSDT', label: 'DOGE', icon: '🐕' },
];
//# sourceMappingURL=types.js.map