import { create } from 'zustand';
import { FOREX_PAIRS } from '../constants/forex-pairs';
import { Tick } from '../services/price-feed';

export interface PairMarketData {
  pairId: string;
  currentPrice: number;
  openPrice24h: number;
  high24h: number;
  low24h: number;
  change24h: number;
  changePct24h: number;
  priceHistory: number[];
  lastUpdated: number;
}

interface MarketState {
  pairs: Record<string, PairMarketData>;
  isLoading: boolean;
  lastTick: number;
  initMarket: (initialData: Record<string, { price: number; open: number; high: number; low: number; history: number[] }>) => void;
  applyTick: (tick: Tick) => void;
}

const defaultData: Record<string, PairMarketData> = {};
for (const pair of FOREX_PAIRS) {
  defaultData[pair.id] = {
    pairId: pair.id,
    currentPrice: pair.basePrice,
    openPrice24h: pair.basePrice,
    high24h: pair.basePrice,
    low24h: pair.basePrice,
    change24h: 0,
    changePct24h: 0,
    priceHistory: Array(20).fill(pair.basePrice),
    lastUpdated: Date.now(),
  };
}

export const useMarketStore = create<MarketState>((set) => ({
  pairs: defaultData,
  isLoading: true,
  lastTick: 0,

  initMarket: (initialData) =>
    set((state) => {
      const pairs = { ...state.pairs };
      for (const [id, data] of Object.entries(initialData)) {
        pairs[id] = {
          ...pairs[id],
          currentPrice: data.price,
          openPrice24h: data.open,
          high24h: data.high,
          low24h: data.low,
          priceHistory: data.history,
          change24h: data.price - data.open,
          changePct24h: ((data.price - data.open) / data.open) * 100,
        };
      }
      return { pairs, isLoading: false };
    }),

  applyTick: (tick) =>
    set((state) => {
      const existing = state.pairs[tick.pairId];
      if (!existing) return state;
      const change24h = tick.mid - existing.openPrice24h;
      const changePct24h = (change24h / existing.openPrice24h) * 100;
      const priceHistory = [...existing.priceHistory.slice(-19), tick.mid];
      return {
        lastTick: tick.timestamp,
        pairs: {
          ...state.pairs,
          [tick.pairId]: {
            ...existing,
            currentPrice: tick.mid,
            high24h: Math.max(existing.high24h, tick.mid),
            low24h: Math.min(existing.low24h, tick.mid),
            change24h,
            changePct24h,
            priceHistory,
            lastUpdated: tick.timestamp,
          },
        },
      };
    }),
}));
