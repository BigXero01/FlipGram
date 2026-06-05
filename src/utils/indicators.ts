export function ema(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const k = 2 / (period + 1);
  const result: number[] = [];
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  result.push(prev);
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    result.push(prev);
  }
  return result;
}

export function rsi(closes: number[], period: number = 14): number {
  if (closes.length < period + 1) return 50;
  const changes = closes.slice(-period - 1).map((v, i, arr) =>
    i === 0 ? 0 : v - arr[i - 1]
  ).slice(1);

  let gains = 0;
  let losses = 0;
  for (const change of changes) {
    if (change > 0) gains += change;
    else losses -= change;
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export interface MACDResult {
  macd: number;
  signal: number;
  histogram: number;
}

export function macd(
  closes: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): MACDResult {
  if (closes.length < slowPeriod + signalPeriod) {
    return { macd: 0, signal: 0, histogram: 0 };
  }
  const fastEma = ema(closes, fastPeriod);
  const slowEma = ema(closes, slowPeriod);
  const minLen = Math.min(fastEma.length, slowEma.length);
  const macdLine = fastEma.slice(-minLen).map((v, i) => v - slowEma.slice(-minLen)[i]);
  const signalLine = ema(macdLine, signalPeriod);
  const lastMacd = macdLine[macdLine.length - 1] ?? 0;
  const lastSignal = signalLine[signalLine.length - 1] ?? 0;
  return {
    macd: lastMacd,
    signal: lastSignal,
    histogram: lastMacd - lastSignal,
  };
}

export function emaScore(fast: number[], slow: number[]): number {
  if (!fast.length || !slow.length) return 50;
  const f = fast[fast.length - 1];
  const s = slow[slow.length - 1];
  const diff = (f - s) / s;
  const clamped = Math.max(-0.002, Math.min(0.002, diff));
  return 50 + (clamped / 0.002) * 50;
}

export function rsiScore(rsiValue: number): number {
  if (rsiValue < 30) return 80 + ((30 - rsiValue) / 30) * 20;
  if (rsiValue > 70) return 20 - ((rsiValue - 70) / 30) * 20;
  return 50 + ((50 - rsiValue) / 50) * -30;
}

export function macdScore(result: MACDResult): number {
  if (result.histogram === 0) return 50;
  const norm = Math.max(-0.001, Math.min(0.001, result.histogram));
  return 50 + (norm / 0.001) * 50;
}
