import { create } from 'zustand';
import { TradeSignal } from '../constants/trading-config';
import { OrderParams } from '../services/risk-manager';

export interface OpenTrade {
  id: string;
  pairId: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  currentPrice: number;
  stopLoss: number;
  takeProfit: number;
  lots: number;
  unrealizedPnL: number;
  openedAt: number;
}

export interface ClosedTrade {
  id: string;
  pairId: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number;
  lots: number;
  realizedPnL: number;
  pips: number;
  openedAt: number;
  closedAt: number;
  closeReason: 'TP' | 'SL' | 'MANUAL' | 'ENGINE';
}

export interface ExecutionLog {
  id: string;
  timestamp: number;
  message: string;
  type: 'INFO' | 'TRADE' | 'SIGNAL' | 'WARN';
}

interface TradingState {
  isEngineOn: boolean;
  openTrades: OpenTrade[];
  closedTrades: ClosedTrade[];
  signals: Record<string, TradeSignal>;
  executionLog: ExecutionLog[];
  lastTradeTimestamps: Record<string, number>;

  toggleEngine: () => void;
  openTrade: (order: OrderParams, symbol: string) => OpenTrade;
  updateTradePrices: (prices: Record<string, number>) => void;
  closeTrade: (tradeId: string, exitPrice: number, reason: ClosedTrade['closeReason'], pnl: number, pips: number) => void;
  updateSignals: (signals: TradeSignal[]) => void;
  addLog: (message: string, type: ExecutionLog['type']) => void;
}

function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useTradingStore = create<TradingState>((set, get) => ({
  isEngineOn: false,
  openTrades: [],
  closedTrades: [],
  signals: {},
  executionLog: [],
  lastTradeTimestamps: {},

  toggleEngine: () => {
    const next = !get().isEngineOn;
    set({ isEngineOn: next });
    get().addLog(next ? 'AI Engine activated. Scanning markets...' : 'AI Engine deactivated.', 'INFO');
  },

  openTrade: (order, symbol) => {
    const trade: OpenTrade = {
      id: genId(),
      pairId: order.pairId,
      symbol,
      direction: order.direction,
      entryPrice: order.entryPrice,
      currentPrice: order.entryPrice,
      stopLoss: order.stopLoss,
      takeProfit: order.takeProfit,
      lots: order.lots,
      unrealizedPnL: 0,
      openedAt: Date.now(),
    };
    set((s) => ({
      openTrades: [...s.openTrades, trade],
      lastTradeTimestamps: { ...s.lastTradeTimestamps, [order.pairId]: Date.now() },
    }));
    get().addLog(`${order.direction} ${symbol} @ ${order.entryPrice.toFixed(5)} | SL: ${order.stopLoss.toFixed(5)} TP: ${order.takeProfit.toFixed(5)}`, 'TRADE');
    return trade;
  },

  updateTradePrices: (prices) =>
    set((s) => ({
      openTrades: s.openTrades.map((t) => {
        const price = prices[t.pairId];
        if (!price) return t;
        const priceDiff = t.direction === 'BUY' ? price - t.entryPrice : t.entryPrice - price;
        return { ...t, currentPrice: price, unrealizedPnL: priceDiff * t.lots * 100000 };
      }),
    })),

  closeTrade: (tradeId, exitPrice, reason, pnl, pips) =>
    set((s) => {
      const trade = s.openTrades.find((t) => t.id === tradeId);
      if (!trade) return s;
      const closed: ClosedTrade = {
        id: trade.id,
        pairId: trade.pairId,
        symbol: trade.symbol,
        direction: trade.direction,
        entryPrice: trade.entryPrice,
        exitPrice,
        lots: trade.lots,
        realizedPnL: pnl,
        pips,
        openedAt: trade.openedAt,
        closedAt: Date.now(),
        closeReason: reason,
      };
      return {
        openTrades: s.openTrades.filter((t) => t.id !== tradeId),
        closedTrades: [closed, ...s.closedTrades].slice(0, 100),
      };
    }),

  updateSignals: (signals) =>
    set(() => ({
      signals: Object.fromEntries(signals.map((s) => [s.pairId, s])),
    })),

  addLog: (message, type) =>
    set((s) => ({
      executionLog: [
        { id: genId(), timestamp: Date.now(), message, type },
        ...s.executionLog,
      ].slice(0, 50),
    })),
}));
