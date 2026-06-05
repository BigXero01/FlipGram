import { useEffect, useRef } from 'react';
import { useTradingStore } from '../store/trading-store';
import { usePortfolioStore } from '../store/portfolio-store';
import { useMarketStore } from '../store/market-store';
import { useUserStore } from '../store/user-store';
import { generateAllSignals } from '../services/trading-engine';
import { buildOrder, canOpenTrade, checkDailyLoss } from '../services/risk-manager';
import { FOREX_PAIRS, getPair } from '../constants/forex-pairs';
import { calcPnL, pipsFromPrice } from '../utils/calculations';

const SIGNAL_INTERVAL_MS = 5000;

export function useTradingEngine() {
  const { isEngineOn, openTrades, closeTrade, openTrade, updateSignals, addLog, lastTradeTimestamps } = useTradingStore();
  const { balance, startingDayEquity, equity, applyTradeResult, recordEquityPoint } = usePortfolioStore();
  const pairs = useMarketStore((s) => s.pairs);
  const preferences = useUserStore((s) => s.preferences);

  const stateRef = useRef({ isEngineOn, openTrades, balance, startingDayEquity, equity, pairs, preferences, lastTradeTimestamps });
  stateRef.current = { isEngineOn, openTrades, balance, startingDayEquity, equity, pairs, preferences, lastTradeTimestamps };

  useEffect(() => {
    const interval = setInterval(() => {
      const { isEngineOn, openTrades, balance, startingDayEquity, equity, pairs, preferences, lastTradeTimestamps } = stateRef.current;

      for (const trade of openTrades) {
        const pair = getPair(trade.pairId);
        if (!pair) continue;
        const currentPrice = pairs[trade.pairId]?.currentPrice ?? trade.currentPrice;
        const pnl = calcPnL(trade.entryPrice, currentPrice, trade.direction, trade.lots, pair);
        const pips = pipsFromPrice(trade.entryPrice, currentPrice, trade.direction, pair.pipSize);

        const hitTP = trade.direction === 'BUY'
          ? currentPrice >= trade.takeProfit
          : currentPrice <= trade.takeProfit;
        const hitSL = trade.direction === 'BUY'
          ? currentPrice <= trade.stopLoss
          : currentPrice >= trade.stopLoss;

        if (hitTP) {
          closeTrade(trade.id, currentPrice, 'TP', pnl, pips);
          applyTradeResult(pnl, true);
          addLog(`TP hit: ${trade.symbol} +$${pnl.toFixed(2)} (+${pips.toFixed(1)} pips)`, 'TRADE');
          recordEquityPoint();
        } else if (hitSL) {
          closeTrade(trade.id, currentPrice, 'SL', pnl, pips);
          applyTradeResult(pnl, false);
          addLog(`SL hit: ${trade.symbol} -$${Math.abs(pnl).toFixed(2)} (${pips.toFixed(1)} pips)`, 'TRADE');
          recordEquityPoint();
        }
      }

      if (!isEngineOn) return;

      if (checkDailyLoss(startingDayEquity, equity)) {
        addLog('Daily loss limit reached. Engine paused for protection.', 'WARN');
        useTradingStore.getState().toggleEngine();
        return;
      }

      const signals = generateAllSignals();
      updateSignals(signals);

      for (const signal of signals) {
        if (signal.type === 'HOLD' || signal.confidence === 'LOW') continue;

        const pair = getPair(signal.pairId);
        if (!pair) continue;

        const { allowed, reason } = canOpenTrade(openTrades.length, lastTradeTimestamps, signal.pairId);
        if (!allowed) {
          if (reason?.includes('Max')) addLog(`${pair.symbol}: ${reason}`, 'WARN');
          continue;
        }

        const order = buildOrder(signal.pairId, signal.type as 'BUY' | 'SELL', signal.price, {
          balance,
          riskPercent: preferences.riskPercent,
          slPips: preferences.slPips,
          tpPips: preferences.tpPips,
        });

        if (!order) continue;

        openTrade(order, pair.symbol);
        addLog(`Signal: ${pair.symbol} ${signal.type} | Score: ${signal.score.toFixed(0)} | Conf: ${signal.confidence}`, 'SIGNAL');
        recordEquityPoint();
        break;
      }
    }, SIGNAL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);
}
