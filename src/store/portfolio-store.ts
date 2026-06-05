import { create } from 'zustand';
import { TRADING_CONFIG } from '../constants/trading-config';

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRADE_PROFIT' | 'TRADE_LOSS';
  amount: number;
  timestamp: number;
  description: string;
}

export interface EquityPoint {
  value: number;
  timestamp: number;
}

interface PortfolioState {
  balance: number;
  equity: number;
  totalDeposited: number;
  totalWithdrawn: number;
  realizedPnL: number;
  unrealizedPnL: number;
  startingDayEquity: number;
  equityHistory: EquityPoint[];
  transactions: Transaction[];
  winCount: number;
  lossCount: number;

  deposit: (amount: number) => void;
  withdraw: (amount: number) => void;
  applyTradeResult: (pnl: number, won: boolean) => void;
  setUnrealizedPnL: (amount: number) => void;
  recordEquityPoint: () => void;
  resetDayEquity: () => void;
}

function genId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

const initBalance = TRADING_CONFIG.startingBalance;

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  balance: initBalance,
  equity: initBalance,
  totalDeposited: initBalance,
  totalWithdrawn: 0,
  realizedPnL: 0,
  unrealizedPnL: 0,
  startingDayEquity: initBalance,
  equityHistory: [{ value: initBalance, timestamp: Date.now() }],
  transactions: [],
  winCount: 0,
  lossCount: 0,

  deposit: (amount) =>
    set((s) => {
      const newBalance = s.balance + amount;
      const tx: Transaction = {
        id: genId(),
        type: 'DEPOSIT',
        amount,
        timestamp: Date.now(),
        description: 'Apple Pay deposit',
      };
      return {
        balance: newBalance,
        equity: newBalance + s.unrealizedPnL,
        totalDeposited: s.totalDeposited + amount,
        transactions: [tx, ...s.transactions],
      };
    }),

  withdraw: (amount) =>
    set((s) => {
      const newBalance = s.balance - amount;
      const tx: Transaction = {
        id: genId(),
        type: 'WITHDRAWAL',
        amount,
        timestamp: Date.now(),
        description: 'Instant withdrawal',
      };
      return {
        balance: newBalance,
        equity: newBalance + s.unrealizedPnL,
        totalWithdrawn: s.totalWithdrawn + amount,
        transactions: [tx, ...s.transactions],
      };
    }),

  applyTradeResult: (pnl, won) =>
    set((s) => {
      const newBalance = s.balance + pnl;
      const newRealized = s.realizedPnL + pnl;
      const tx: Transaction = {
        id: genId(),
        type: pnl >= 0 ? 'TRADE_PROFIT' : 'TRADE_LOSS',
        amount: pnl,
        timestamp: Date.now(),
        description: pnl >= 0 ? `Trade profit +$${pnl.toFixed(2)}` : `Trade loss -$${Math.abs(pnl).toFixed(2)}`,
      };
      return {
        balance: newBalance,
        equity: newBalance + s.unrealizedPnL,
        realizedPnL: newRealized,
        winCount: won ? s.winCount + 1 : s.winCount,
        lossCount: !won ? s.lossCount + 1 : s.lossCount,
        transactions: [tx, ...s.transactions],
      };
    }),

  setUnrealizedPnL: (amount) =>
    set((s) => ({ unrealizedPnL: amount, equity: s.balance + amount })),

  recordEquityPoint: () =>
    set((s) => ({
      equityHistory: [
        ...s.equityHistory.slice(-199),
        { value: s.equity, timestamp: Date.now() },
      ],
    })),

  resetDayEquity: () =>
    set((s) => ({ startingDayEquity: s.equity })),
}));

export function selectROI(state: PortfolioState): number {
  if (state.totalDeposited === 0) return 0;
  return ((state.equity - state.totalDeposited) / state.totalDeposited) * 100;
}

export function selectTodayPnL(state: PortfolioState): number {
  return state.equity - state.startingDayEquity;
}

export function selectWinRate(state: PortfolioState): number {
  const total = state.winCount + state.lossCount;
  if (total === 0) return 0;
  return (state.winCount / total) * 100;
}
