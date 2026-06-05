import { ForexPair } from '../constants/forex-pairs';

export function calcPipValue(pair: ForexPair, lots: number): number {
  return pair.pipValue * lots;
}

export function calcLotSize(
  balance: number,
  riskPercent: number,
  slPips: number,
  pair: ForexPair,
): number {
  const riskAmount = (balance * riskPercent) / 100;
  const lots = riskAmount / (slPips * pair.pipValue);
  return Math.min(Math.max(lots, 0.01), 10);
}

export function calcPnL(
  entryPrice: number,
  currentPrice: number,
  direction: 'BUY' | 'SELL',
  lots: number,
  pair: ForexPair,
): number {
  const priceDiff = direction === 'BUY'
    ? currentPrice - entryPrice
    : entryPrice - currentPrice;
  const pips = priceDiff / pair.pipSize;
  return pips * pair.pipValue * lots;
}

export function calcROI(initialBalance: number, currentEquity: number): number {
  if (initialBalance === 0) return 0;
  return ((currentEquity - initialBalance) / initialBalance) * 100;
}

export function calcWinRate(wins: number, total: number): number {
  if (total === 0) return 0;
  return (wins / total) * 100;
}

export function pipsFromPrice(
  entryPrice: number,
  currentPrice: number,
  direction: 'BUY' | 'SELL',
  pipSize: number,
): number {
  const diff = direction === 'BUY'
    ? currentPrice - entryPrice
    : entryPrice - currentPrice;
  return diff / pipSize;
}
