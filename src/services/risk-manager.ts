import { getPair } from '../constants/forex-pairs';
import { TRADING_CONFIG } from '../constants/trading-config';
import { calcLotSize } from '../utils/calculations';

export interface RiskParams {
  balance: number;
  riskPercent: number;
  slPips?: number;
  tpPips?: number;
}

export interface OrderParams {
  pairId: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  lots: number;
}

export function buildOrder(
  pairId: string,
  direction: 'BUY' | 'SELL',
  entryPrice: number,
  risk: RiskParams,
): OrderParams | null {
  const pair = getPair(pairId);
  if (!pair) return null;

  const slPips = risk.slPips ?? TRADING_CONFIG.risk.defaultSlPips;
  const tpPips = risk.tpPips ?? TRADING_CONFIG.risk.defaultTpPips;
  const lots = calcLotSize(risk.balance, risk.riskPercent, slPips, pair);

  const slDistance = slPips * pair.pipSize;
  const tpDistance = tpPips * pair.pipSize;

  const stopLoss = direction === 'BUY' ? entryPrice - slDistance : entryPrice + slDistance;
  const takeProfit = direction === 'BUY' ? entryPrice + tpDistance : entryPrice - tpDistance;

  return { pairId, direction, entryPrice, stopLoss, takeProfit, lots };
}

export function checkDailyLoss(
  startingDayEquity: number,
  currentEquity: number,
): boolean {
  const loss = ((startingDayEquity - currentEquity) / startingDayEquity) * 100;
  return loss >= TRADING_CONFIG.risk.dailyLossLimitPercent;
}

export function canOpenTrade(
  openTradeCount: number,
  lastTradeTimestamps: Record<string, number>,
  pairId: string,
): { allowed: boolean; reason?: string } {
  if (openTradeCount >= TRADING_CONFIG.risk.maxConcurrentTrades) {
    return { allowed: false, reason: 'Max concurrent trades reached' };
  }
  const lastTrade = lastTradeTimestamps[pairId] ?? 0;
  const timeSince = Date.now() - lastTrade;
  if (timeSince < TRADING_CONFIG.risk.cooldownMs) {
    const remaining = Math.ceil((TRADING_CONFIG.risk.cooldownMs - timeSince) / 1000);
    return { allowed: false, reason: `Cooldown: ${remaining}s remaining` };
  }
  return { allowed: true };
}
