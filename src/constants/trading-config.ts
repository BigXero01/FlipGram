export const TRADING_CONFIG = {
  ema: {
    fast: 9,
    slow: 21,
  },
  rsi: {
    period: 14,
    overbought: 70,
    oversold: 30,
  },
  macd: {
    fast: 12,
    slow: 26,
    signal: 9,
  },
  signals: {
    buyThreshold: 68,
    sellThreshold: 32,
    emaWeight: 0.40,
    rsiWeight: 0.35,
    macdWeight: 0.25,
  },
  risk: {
    defaultRiskPercent: 2,
    minRiskPercent: 1,
    maxRiskPercent: 3,
    defaultSlPips: 20,
    defaultTpPips: 40,
    maxConcurrentTrades: 4,
    dailyLossLimitPercent: 5,
    cooldownMs: 5 * 60 * 1000,
  },
  feed: {
    tickIntervalMs: 500,
    candleIntervalMs: 60_000,
    historyCandles: 200,
  },
  startingBalance: 10_000,
} as const;

export type SignalType = 'BUY' | 'SELL' | 'HOLD';

export interface TradeSignal {
  pairId: string;
  type: SignalType;
  score: number;
  price: number;
  timestamp: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}
