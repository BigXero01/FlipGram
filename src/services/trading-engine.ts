import { FOREX_PAIRS, getPair } from '../constants/forex-pairs';
import { TRADING_CONFIG, TradeSignal, SignalType } from '../constants/trading-config';
import { ema, rsi, macd, emaScore, rsiScore, macdScore } from '../utils/indicators';
import { priceFeed } from './price-feed';

export function generateSignal(pairId: string): TradeSignal {
  const pair = getPair(pairId);
  if (!pair) throw new Error(`Unknown pair: ${pairId}`);

  const closes = priceFeed.getCloses(pairId);
  const currentPrice = priceFeed.getCurrentPrice(pairId);

  if (closes.length < 30) {
    return { pairId, type: 'HOLD', score: 50, price: currentPrice, timestamp: Date.now(), confidence: 'LOW' };
  }

  const fastEma = ema(closes, TRADING_CONFIG.ema.fast);
  const slowEma = ema(closes, TRADING_CONFIG.ema.slow);
  const rsiVal = rsi(closes, TRADING_CONFIG.rsi.period);
  const macdVal = macd(closes, TRADING_CONFIG.macd.fast, TRADING_CONFIG.macd.slow, TRADING_CONFIG.macd.signal);

  const emaS = emaScore(fastEma, slowEma);
  const rsiS = rsiScore(rsiVal);
  const macdS = macdScore(macdVal);

  const { emaWeight, rsiWeight, macdWeight } = TRADING_CONFIG.signals;
  const score = emaS * emaWeight + rsiS * rsiWeight + macdS * macdWeight;
  const clampedScore = Math.max(0, Math.min(100, score));

  let type: SignalType = 'HOLD';
  if (clampedScore >= TRADING_CONFIG.signals.buyThreshold) type = 'BUY';
  else if (clampedScore <= TRADING_CONFIG.signals.sellThreshold) type = 'SELL';

  const diff = Math.abs(clampedScore - 50);
  const confidence = diff >= 25 ? 'HIGH' : diff >= 15 ? 'MEDIUM' : 'LOW';

  return { pairId, type, score: clampedScore, price: currentPrice, timestamp: Date.now(), confidence };
}

export function generateAllSignals(): TradeSignal[] {
  return FOREX_PAIRS.map((p) => generateSignal(p.id));
}
