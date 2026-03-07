export function calculateATR(candles, period = 14) {
    if (candles.length === 0)
        return 0;
    if (candles.length < period + 1)
        return candles[candles.length - 1].high - candles[candles.length - 1].low;
    let atrSum = 0;
    for (let i = candles.length - period; i < candles.length; i++) {
        const tr = Math.max(candles[i].high - candles[i].low, Math.abs(candles[i].high - candles[i - 1].close), Math.abs(candles[i].low - candles[i - 1].close));
        atrSum += tr;
    }
    return atrSum / period;
}
export function calculateEMA(candles, period) {
    if (candles.length === 0)
        return [];
    const closes = candles.map(c => c.close);
    const ema = [closes[0]];
    const k = 2 / (period + 1);
    for (let i = 1; i < closes.length; i++) {
        ema.push(closes[i] * k + ema[i - 1] * (1 - k));
    }
    return ema;
}
export function calculateRSI(candles, period = 14) {
    if (candles.length === 0)
        return [];
    const rsi = [];
    const closes = candles.map(c => c.close);
    for (let i = 0; i < period; i++)
        rsi.push(50);
    for (let i = period; i < closes.length; i++) {
        let gains = 0, losses = 0;
        for (let j = i - period + 1; j <= i; j++) {
            const diff = closes[j] - closes[j - 1];
            if (diff > 0)
                gains += diff;
            else
                losses -= diff;
        }
        const avgGain = gains / period;
        const avgLoss = losses / period;
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi.push(+(100 - 100 / (1 + rs)).toFixed(1));
    }
    return rsi;
}
export function calculateMACD(candles) {
    if (candles.length === 0)
        return { macd: [], signal: [], histogram: [] };
    const ema12 = calculateEMA(candles, 12);
    const ema26 = calculateEMA(candles, 26);
    const macdLine = ema12.map((v, i) => v - ema26[i]);
    const signalLine = [macdLine[0]];
    const k = 2 / 10;
    for (let i = 1; i < macdLine.length; i++) {
        signalLine.push(macdLine[i] * k + signalLine[i - 1] * (1 - k));
    }
    const histogram = macdLine.map((v, i) => v - signalLine[i]);
    return { macd: macdLine, signal: signalLine, histogram };
}
export function calculatePivots(candles) {
    if (candles.length === 0)
        return { pp: 0, r1: 0, r2: 0, r3: 0, s1: 0, s2: 0, s3: 0 };
    const lastTime = candles[candles.length - 1].time;
    const todayStart = lastTime - (lastTime % 86400);
    const prevDayCandles = candles.filter(c => c.time >= todayStart - 86400 && c.time < todayStart);
    let h, l, c;
    if (prevDayCandles.length >= 2) {
        h = Math.max(...prevDayCandles.map(c => c.high));
        l = Math.min(...prevDayCandles.map(c => c.low));
        c = prevDayCandles[prevDayCandles.length - 1].close;
    }
    else {
        const sessionEnd = Math.max(1, Math.floor(candles.length * 2 / 3));
        const sessionCandles = candles.slice(0, sessionEnd);
        h = Math.max(...sessionCandles.map(c => c.high));
        l = Math.min(...sessionCandles.map(c => c.low));
        c = sessionCandles[sessionCandles.length - 1].close;
    }
    const pp = (h + l + c) / 3;
    return {
        pp: +pp.toFixed(2), r1: +(2 * pp - l).toFixed(2), r2: +(pp + (h - l)).toFixed(2), r3: +(h + 2 * (pp - l)).toFixed(2),
        s1: +(2 * pp - h).toFixed(2), s2: +(pp - (h - l)).toFixed(2), s3: +(l - 2 * (h - pp)).toFixed(2),
    };
}
export function detectPatterns(candles) {
    const patterns = [];
    const atr = calculateATR(candles);
    for (let i = 1; i < candles.length; i++) {
        const c = candles[i], prev = candles[i - 1];
        const body = Math.abs(c.close - c.open), range = c.high - c.low;
        const upperShadow = c.high - Math.max(c.open, c.close);
        const lowerShadow = Math.min(c.open, c.close) - c.low;
        if (body < range * 0.1 && range > atr * 0.1)
            patterns.push({ name: 'Doji', nameVi: 'Nến Doji', type: 'neutral', description: 'Thị trường do dự', index: i });
        if (body < range * 0.1 && upperShadow > range * 0.6 && lowerShadow < range * 0.1 && range > atr * 0.1)
            patterns.push({ name: 'Gravestone Doji', nameVi: 'Doji Bia Mộ', type: 'bearish', description: 'Đảo chiều giảm mạnh', index: i });
        if (body < range * 0.1 && lowerShadow > range * 0.6 && upperShadow < range * 0.1 && range > atr * 0.1)
            patterns.push({ name: 'Dragonfly Doji', nameVi: 'Doji Chuồn Chuồn', type: 'bullish', description: 'Đảo chiều tăng', index: i });
        if (lowerShadow > body * 2 && upperShadow < body * 0.5 && c.close > c.open)
            patterns.push({ name: 'Hammer', nameVi: 'Nến Búa', type: 'bullish', description: 'Tín hiệu đảo chiều tăng', index: i });
        if (upperShadow > body * 2 && lowerShadow < body * 0.5 && c.close > c.open)
            patterns.push({ name: 'Inverted Hammer', nameVi: 'Búa Ngược', type: 'bullish', description: 'Đảo chiều tăng tiềm năng', index: i });
        if (upperShadow > body * 2 && lowerShadow < body * 0.5 && c.close < c.open)
            patterns.push({ name: 'Shooting Star', nameVi: 'Sao Băng', type: 'bearish', description: 'Đảo chiều giảm', index: i });
        if (lowerShadow > body * 2 && upperShadow < body * 0.5 && c.close < c.open)
            patterns.push({ name: 'Hanging Man', nameVi: 'Người Treo Cổ', type: 'bearish', description: 'Đảo chiều giảm tại đỉnh', index: i });
        if (prev.close < prev.open && c.close > c.open && c.open < prev.close && c.close > prev.open)
            patterns.push({ name: 'Bullish Engulfing', nameVi: 'Nhấn Chìm Tăng', type: 'bullish', description: 'Đảo chiều tăng mạnh', index: i });
        if (prev.close > prev.open && c.close < c.open && c.open > prev.close && c.close < prev.open)
            patterns.push({ name: 'Bearish Engulfing', nameVi: 'Nhấn Chìm Giảm', type: 'bearish', description: 'Đảo chiều giảm mạnh', index: i });
        if (prev.close < prev.open && c.close > c.open && c.open <= prev.close + atr * 0.1 && c.close > (prev.open + prev.close) / 2 && c.close < prev.open)
            patterns.push({ name: 'Piercing Line', nameVi: 'Đường Xuyên', type: 'bullish', description: 'Đảo chiều tăng', index: i });
        if (prev.close > prev.open && c.close < c.open && c.open >= prev.close - atr * 0.1 && c.close < (prev.open + prev.close) / 2 && c.close > prev.open)
            patterns.push({ name: 'Dark Cloud Cover', nameVi: 'Mây Đen Bao Phủ', type: 'bearish', description: 'Đảo chiều giảm', index: i });
        if (Math.abs(c.low - prev.low) < range * 0.05 && prev.close < prev.open && c.close > c.open)
            patterns.push({ name: 'Tweezer Bottom', nameVi: 'Đáy Nhíp', type: 'bullish', description: 'Hỗ trợ mạnh', index: i });
        if (Math.abs(c.high - prev.high) < range * 0.05 && prev.close > prev.open && c.close < c.open)
            patterns.push({ name: 'Tweezer Top', nameVi: 'Đỉnh Nhíp', type: 'bearish', description: 'Kháng cự mạnh', index: i });
        if (i >= 2) {
            const pp2 = candles[i - 2];
            const ppBody = Math.abs(pp2.close - pp2.open), ppRange = pp2.high - pp2.low;
            const prevBody = Math.abs(prev.close - prev.open), prevRange = prev.high - prev.low;
            if (pp2.close > pp2.open && prev.close > prev.open && c.close > c.open && prev.close > pp2.close && c.close > prev.close)
                patterns.push({ name: 'Three White Soldiers', nameVi: 'Ba Lính Trắng', type: 'bullish', description: 'Xu hướng tăng mạnh', index: i });
            if (pp2.close < pp2.open && prev.close < prev.open && c.close < c.open && prev.close < pp2.close && c.close < prev.close)
                patterns.push({ name: 'Three Black Crows', nameVi: 'Ba Con Quạ Đen', type: 'bearish', description: 'Xu hướng giảm mạnh', index: i });
            if (pp2.close < pp2.open && ppBody > ppRange * 0.5 && prevBody < prevRange * 0.3 && c.close > c.open && body > range * 0.5 && c.close > (pp2.open + pp2.close) / 2)
                patterns.push({ name: 'Morning Star', nameVi: 'Sao Mai', type: 'bullish', description: 'Đảo chiều tăng 3 nến', index: i });
            if (pp2.close > pp2.open && ppBody > ppRange * 0.5 && prevBody < prevRange * 0.3 && c.close < c.open && body > range * 0.5 && c.close < (pp2.open + pp2.close) / 2)
                patterns.push({ name: 'Evening Star', nameVi: 'Sao Hôm', type: 'bearish', description: 'Đảo chiều giảm 3 nến', index: i });
        }
    }
    return patterns.slice(-12);
}
export function detectMarketStructure(candles) {
    const len = candles.length;
    if (len < 20)
        return { trend: 'SIDEWAYS', swings: [], lastSwing: '' };
    const lookback = Math.max(3, Math.min(7, Math.floor(len / 50)));
    const scanStart = Math.max(lookback, Math.floor(len * 0.3));
    const swingHighs = [];
    const swingLows = [];
    for (let i = scanStart; i < len - lookback; i++) {
        let isHigh = true, isLow = true;
        for (let j = 1; j <= lookback; j++) {
            if (candles[i].high < candles[i - j].high || candles[i].high < candles[i + j].high)
                isHigh = false;
            if (candles[i].low > candles[i - j].low || candles[i].low > candles[i + j].low)
                isLow = false;
        }
        if (isHigh)
            swingHighs.push({ index: i, price: candles[i].high });
        if (isLow)
            swingLows.push({ index: i, price: candles[i].low });
    }
    const swings = [];
    for (let i = 1; i < swingHighs.length; i++) {
        const cur = swingHighs[i].price, prevSH = swingHighs[i - 1].price;
        swings.push({ type: cur > prevSH ? 'HH' : cur < prevSH ? 'LH' : 'SH', price: cur, index: swingHighs[i].index });
    }
    for (let i = 1; i < swingLows.length; i++) {
        const cur = swingLows[i].price, prevSL = swingLows[i - 1].price;
        swings.push({ type: cur > prevSL ? 'HL' : cur < prevSL ? 'LL' : 'SL', price: cur, index: swingLows[i].index });
    }
    swings.sort((a, b) => a.index - b.index);
    const recent = swings.slice(-4);
    let hhCount = 0, hlCount = 0, lhCount = 0, llCount = 0;
    for (const s of recent) {
        if (s.type === 'HH')
            hhCount++;
        if (s.type === 'HL')
            hlCount++;
        if (s.type === 'LH')
            lhCount++;
        if (s.type === 'LL')
            llCount++;
    }
    let trend = 'SIDEWAYS';
    if (hhCount + hlCount >= 2 && hhCount + hlCount > lhCount + llCount)
        trend = 'UPTREND';
    if (lhCount + llCount >= 2 && lhCount + llCount > hhCount + hlCount)
        trend = 'DOWNTREND';
    return { trend, swings, lastSwing: swings.length > 0 ? swings[swings.length - 1].type : '' };
}
function formatCandleTime(unixSec) {
    return new Date(unixSec * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}
function detectRSIDivergence(candles, rsiData) {
    const len = candles.length;
    if (len < 20 || rsiData.length < len)
        return null;
    const lookback = 20, start = len - lookback;
    let low1Idx = start, low2Idx = start;
    for (let i = start; i < len; i++) {
        if (candles[i].low < candles[low1Idx].low) {
            low2Idx = low1Idx;
            low1Idx = i;
        }
        else if (candles[i].low < candles[low2Idx].low && i !== low1Idx)
            low2Idx = i;
    }
    if (low1Idx > low2Idx && candles[low1Idx].low < candles[low2Idx].low && rsiData[low1Idx] > rsiData[low2Idx])
        return 'bullish';
    let high1Idx = start, high2Idx = start;
    for (let i = start; i < len; i++) {
        if (candles[i].high > candles[high1Idx].high) {
            high2Idx = high1Idx;
            high1Idx = i;
        }
        else if (candles[i].high > candles[high2Idx].high && i !== high1Idx)
            high2Idx = i;
    }
    if (high1Idx > high2Idx && candles[high1Idx].high > candles[high2Idx].high && rsiData[high1Idx] < rsiData[high2Idx])
        return 'bearish';
    return null;
}
function countLevelTests(candles, price, tolerance) {
    let count = 0;
    for (const c of candles) {
        if (Math.abs(c.high - price) < tolerance || Math.abs(c.low - price) < tolerance)
            count++;
    }
    return count;
}
export function generateSignals(candles, pivots) {
    if (candles.length < 30)
        return [];
    const signals = [];
    const last = candles[candles.length - 1], prev = candles[candles.length - 2];
    const atr = calculateATR(candles), threshold = atr * 0.3;
    const timeStr = formatCandleTime(last.time);
    if (prev.close < pivots.s1 - threshold && last.close > pivots.s1)
        signals.push({ type: 'BUY', price: last.close, time: timeStr, reason: 'Vượt S1 với momentum', strength: 3 });
    if (prev.close > pivots.r1 + threshold && last.close < pivots.r1)
        signals.push({ type: 'SELL', price: last.close, time: timeStr, reason: 'Thủng R1 – kháng cự từ chối', strength: 3 });
    const rsiData = calculateRSI(candles);
    const rsiNow = rsiData[rsiData.length - 1], rsiPrev = rsiData[rsiData.length - 2];
    if (rsiPrev <= 30 && rsiNow > 30)
        signals.push({ type: 'BUY', price: last.close, time: timeStr, reason: `RSI thoát quá bán (${rsiNow.toFixed(1)})`, strength: 3 });
    if (rsiPrev >= 70 && rsiNow < 70)
        signals.push({ type: 'SELL', price: last.close, time: timeStr, reason: `RSI thoát quá mua (${rsiNow.toFixed(1)})`, strength: 3 });
    const macd = calculateMACD(candles);
    const macdLen = macd.macd.length;
    if (macdLen >= 2) {
        if (macd.macd[macdLen - 2] <= macd.signal[macdLen - 2] && macd.macd[macdLen - 1] > macd.signal[macdLen - 1])
            signals.push({ type: 'BUY', price: last.close, time: timeStr, reason: 'MACD bullish crossover', strength: 3 });
        if (macd.macd[macdLen - 2] >= macd.signal[macdLen - 2] && macd.macd[macdLen - 1] < macd.signal[macdLen - 1])
            signals.push({ type: 'SELL', price: last.close, time: timeStr, reason: 'MACD bearish crossover', strength: 3 });
    }
    const ema9 = calculateEMA(candles, 9), ema21 = calculateEMA(candles, 21);
    const eLen = ema9.length;
    if (eLen >= 2) {
        if (ema9[eLen - 2] <= ema21[eLen - 2] && ema9[eLen - 1] > ema21[eLen - 1])
            signals.push({ type: 'BUY', price: last.close, time: timeStr, reason: 'EMA9 Golden Cross', strength: 4 });
        if (ema9[eLen - 2] >= ema21[eLen - 2] && ema9[eLen - 1] < ema21[eLen - 1])
            signals.push({ type: 'SELL', price: last.close, time: timeStr, reason: 'EMA9 Death Cross', strength: 4 });
    }
    const recentVols = candles.slice(-20).map(c => c.volume);
    const avgVol = recentVols.reduce((s, v) => s + v, 0) / recentVols.length;
    if (last.volume > avgVol * 2) {
        signals.push({ type: last.close > last.open ? 'BUY' : 'SELL', price: last.close, time: timeStr,
            reason: `Vol spike x${(last.volume / avgVol).toFixed(1)}`, strength: 4 });
    }
    const structure = detectMarketStructure(candles);
    if (structure.trend === 'UPTREND' && structure.lastSwing === 'HL')
        signals.push({ type: 'BUY', price: last.close, time: timeStr, reason: `Market Structure: UPTREND`, strength: 5 });
    if (structure.trend === 'DOWNTREND' && structure.lastSwing === 'LH')
        signals.push({ type: 'SELL', price: last.close, time: timeStr, reason: `Market Structure: DOWNTREND`, strength: 5 });
    const divergence = detectRSIDivergence(candles, rsiData);
    if (divergence === 'bullish')
        signals.push({ type: 'BUY', price: last.close, time: timeStr, reason: 'RSI Bullish Divergence', strength: 5 });
    if (divergence === 'bearish')
        signals.push({ type: 'SELL', price: last.close, time: timeStr, reason: 'RSI Bearish Divergence', strength: 5 });
    signals.sort((a, b) => b.strength - a.strength);
    return signals.slice(0, 8);
}
export function generateAlerts(candles, pivots, patterns) {
    if (candles.length === 0)
        return [];
    const last = candles[candles.length - 1];
    const atr = calculateATR(candles);
    const alerts = [];
    const tolerance = atr * 0.3;
    const levels = [
        { price: pivots.r1, label: 'R1', type: 'resistance' },
        { price: pivots.r2, label: 'R2', type: 'resistance' },
        { price: pivots.r3, label: 'R3', type: 'resistance' },
        { price: pivots.s1, label: 'S1', type: 'support' },
        { price: pivots.s2, label: 'S2', type: 'support' },
        { price: pivots.s3, label: 'S3', type: 'support' },
    ];
    for (const level of levels) {
        const dist = Math.abs(last.close - level.price) / atr;
        if (dist >= 2)
            continue;
        const isRes = level.type === 'resistance';
        const nearestPattern = patterns.find(p => p.type === (isRes ? 'bearish' : 'bullish'));
        const testCount = countLevelTests(candles, level.price, tolerance);
        let confidence = Math.round(70 - dist * 12 + Math.min(testCount, 6) * 3);
        if (nearestPattern)
            confidence += 8;
        confidence = Math.max(50, Math.min(95, confidence));
        const entry = level.price;
        const scalp = isRes ? +(entry - atr * 0.5).toFixed(2) : +(entry + atr * 0.5).toFixed(2);
        const swing = isRes ? +(entry - atr * 1.5).toFixed(2) : +(entry + atr * 1.5).toFixed(2);
        const stopLoss = isRes ? +(entry + atr * 0.8).toFixed(2) : +(entry - atr * 0.8).toFixed(2);
        const reward = isRes ? entry - swing : swing - entry;
        const risk = isRes ? stopLoss - entry : entry - stopLoss;
        const rrVal = risk > 0 ? +(reward / risk).toFixed(1) : 0;
        alerts.push({
            id: `${level.type.slice(0, 3)}-${level.label}`,
            type: level.type, price: level.price, label: level.label,
            atrDistance: +dist.toFixed(1),
            strength: dist < 0.6 ? 'Rất mạnh' : dist < 1.2 ? 'Mạnh' : 'Trung bình',
            confidence, testCount, rrRatio: `1:${rrVal}`,
            action: isRes ? (dist < 0.5 ? 'Chờ rejection để Short' : 'Quan sát breakout hoặc rejection') :
                (dist < 0.5 ? 'Chờ bounce để Long' : 'Quan sát bounce hoặc breakdown'),
            pattern: nearestPattern ? `Mô hình: ${nearestPattern.nameVi}` : 'Chưa có mô hình xác nhận',
            scalp, swing, stopLoss, stopLossAdjusted: testCount >= 3, auto: true,
        });
    }
    return alerts;
}
export function generateTrendLines(candles) {
    const lines = [];
    const len = candles.length;
    if (len < 20)
        return lines;
    const atr = calculateATR(candles);
    const lookback = Math.max(3, Math.min(10, Math.floor(len / 40)));
    const scanStart = Math.max(lookback, Math.floor(len * 0.2));
    const swingHighs = [];
    const swingLows = [];
    for (let i = scanStart; i < len - lookback; i++) {
        let isHigh = true, isLow = true;
        for (let j = 1; j <= lookback; j++) {
            if (candles[i].high < candles[i - j].high || candles[i].high < candles[i + j].high)
                isHigh = false;
            if (candles[i].low > candles[i - j].low || candles[i].low > candles[i + j].low)
                isLow = false;
        }
        if (isHigh)
            swingHighs.push({ index: i, price: candles[i].high });
        if (isLow)
            swingLows.push({ index: i, price: candles[i].low });
    }
    const tolerance = atr * 0.25;
    const minGap = Math.max(10, Math.floor(len / 25));
    function scoreLine(sIdx, sP, eIdx, eP, useHigh) {
        const slope = (eP - sP) / (eIdx - sIdx);
        let touches = 0;
        let recentTouch = false;
        const recentThreshold = len - Math.floor(len * 0.15);
        for (let i = sIdx; i < len; i++) {
            const linePrice = sP + slope * (i - sIdx);
            const cP = useHigh ? candles[i].high : candles[i].low;
            if (Math.abs(cP - linePrice) < tolerance || (linePrice >= candles[i].low - tolerance * 0.5 && linePrice <= candles[i].high + tolerance * 0.5)) {
                touches++;
                if (i >= recentThreshold)
                    recentTouch = true;
            }
        }
        return { touches, recentTouch };
    }
    const bestRes = [], bestSup = [];
    for (let i = 0; i < swingHighs.length - 1; i++) {
        for (let j = i + 1; j < swingHighs.length; j++) {
            if (swingHighs[j].index - swingHighs[i].index < minGap)
                continue;
            const { touches, recentTouch } = scoreLine(swingHighs[i].index, swingHighs[i].price, swingHighs[j].index, swingHighs[j].price, true);
            if (touches >= 3)
                bestRes.push({ a: swingHighs[i], b: swingHighs[j], score: touches, recentTouch });
        }
    }
    for (let i = 0; i < swingLows.length - 1; i++) {
        for (let j = i + 1; j < swingLows.length; j++) {
            if (swingLows[j].index - swingLows[i].index < minGap)
                continue;
            const { touches, recentTouch } = scoreLine(swingLows[i].index, swingLows[i].price, swingLows[j].index, swingLows[j].price, false);
            if (touches >= 3)
                bestSup.push({ a: swingLows[i], b: swingLows[j], score: touches, recentTouch });
        }
    }
    bestRes.sort((x, y) => x.recentTouch !== y.recentTouch ? (x.recentTouch ? -1 : 1) : y.score - x.score);
    bestSup.sort((x, y) => x.recentTouch !== y.recentTouch ? (x.recentTouch ? -1 : 1) : y.score - x.score);
    for (const r of bestRes.slice(0, 2)) {
        const slope = (r.b.price - r.a.price) / (r.b.index - r.a.index);
        lines.push({ startIndex: r.a.index, endIndex: len - 1, startPrice: r.a.price, endPrice: r.a.price + slope * (len - 1 - r.a.index), type: 'resistance', color: '#ef5350' });
    }
    for (const s of bestSup.slice(0, 2)) {
        const slope = (s.b.price - s.a.price) / (s.b.index - s.a.index);
        lines.push({ startIndex: s.a.index, endIndex: len - 1, startPrice: s.a.price, endPrice: s.a.price + slope * (len - 1 - s.a.index), type: 'support', color: '#26c682' });
    }
    // Horizontal channels
    const recentStart = Math.floor(len * 0.7);
    const recentCandles = candles.slice(recentStart);
    const recentHigh = Math.max(...recentCandles.map(c => c.high));
    const recentLow = Math.min(...recentCandles.map(c => c.low));
    lines.push({ startIndex: recentStart, endIndex: len - 1, startPrice: recentHigh, endPrice: recentHigh, type: 'channel', color: '#ffcc00' });
    lines.push({ startIndex: recentStart, endIndex: len - 1, startPrice: recentLow, endPrice: recentLow, type: 'channel', color: '#ffcc00' });
    return lines;
}
export function getSentiment(candles) {
    if (candles.length === 0)
        return { bullPct: 50, bearPct: 50 };
    const recent = candles.slice(-20);
    const bulls = recent.filter(c => c.close >= c.open).length;
    const pct = Math.round((bulls / recent.length) * 100);
    return { bullPct: pct, bearPct: 100 - pct };
}
//# sourceMappingURL=tradingCalc.js.map