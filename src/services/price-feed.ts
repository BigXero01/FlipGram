import { FOREX_PAIRS, ForexPair } from '../constants/forex-pairs';
import { TRADING_CONFIG } from '../constants/trading-config';

export interface Tick {
  pairId: string;
  bid: number;
  ask: number;
  mid: number;
  timestamp: number;
}

export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}

export interface PairFeedState {
  currentPrice: number;
  openPrice24h: number;
  high24h: number;
  low24h: number;
  candles: Candle[];
  priceHistory: number[];
}

type TickCallback = (tick: Tick) => void;

function gaussianRandom(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function spreadFor(pair: ForexPair): number {
  return pair.pipSize * 1.5;
}

class PriceFeedService {
  private state: Map<string, PairFeedState> = new Map();
  private subscribers: Set<TickCallback> = new Set();
  private tickInterval: ReturnType<typeof setInterval> | null = null;
  private candleInterval: ReturnType<typeof setInterval> | null = null;
  private candleOpen: Map<string, number> = new Map();
  private candleHigh: Map<string, number> = new Map();
  private candleLow: Map<string, number> = new Map();

  constructor() {
    this.initState();
  }

  private initState() {
    for (const pair of FOREX_PAIRS) {
      const seed = pair.basePrice + (Math.random() - 0.5) * pair.basePrice * 0.002;
      const hist = this.generateHistory(seed, pair);
      this.state.set(pair.id, {
        currentPrice: seed,
        openPrice24h: seed * (1 + (Math.random() - 0.5) * 0.004),
        high24h: seed * 1.003,
        low24h: seed * 0.997,
        candles: hist,
        priceHistory: hist.map((c) => c.close),
      });
      this.candleOpen.set(pair.id, seed);
      this.candleHigh.set(pair.id, seed);
      this.candleLow.set(pair.id, seed);
    }
  }

  private generateHistory(basePrice: number, pair: ForexPair): Candle[] {
    const candles: Candle[] = [];
    let price = basePrice * (1 + (Math.random() - 0.5) * 0.01);
    const now = Date.now();
    for (let i = TRADING_CONFIG.feed.historyCandles - 1; i >= 0; i--) {
      const open = price;
      const changes = Array.from({ length: 10 }, () =>
        price * pair.volatility * gaussianRandom()
      );
      const closes = changes.map((_, j) => {
        let p = open;
        for (let k = 0; k <= j; k++) p += changes[k];
        return p;
      });
      const close = closes[closes.length - 1];
      const high = Math.max(open, ...closes);
      const low = Math.min(open, ...closes);
      candles.push({
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 1000 + 200),
        timestamp: now - i * TRADING_CONFIG.feed.candleIntervalMs,
      });
      price = close;
    }
    return candles;
  }

  private tick() {
    for (const pair of FOREX_PAIRS) {
      const state = this.state.get(pair.id)!;
      const change = state.currentPrice * pair.volatility * gaussianRandom();
      const newPrice = Math.max(state.currentPrice + change, pair.basePrice * 0.9);

      state.currentPrice = newPrice;
      state.high24h = Math.max(state.high24h, newPrice);
      state.low24h = Math.min(state.low24h, newPrice);
      state.priceHistory = [...state.priceHistory.slice(-199), newPrice];

      this.candleHigh.set(pair.id, Math.max(this.candleHigh.get(pair.id)!, newPrice));
      this.candleLow.set(pair.id, Math.min(this.candleLow.get(pair.id)!, newPrice));

      const spread = spreadFor(pair);
      const tick: Tick = {
        pairId: pair.id,
        bid: newPrice - spread / 2,
        ask: newPrice + spread / 2,
        mid: newPrice,
        timestamp: Date.now(),
      };

      for (const cb of this.subscribers) cb(tick);
    }
  }

  private closeCandle() {
    const now = Date.now();
    for (const pair of FOREX_PAIRS) {
      const state = this.state.get(pair.id)!;
      const open = this.candleOpen.get(pair.id)!;
      const high = this.candleHigh.get(pair.id)!;
      const low = this.candleLow.get(pair.id)!;
      const close = state.currentPrice;
      const candle: Candle = { open, high, low, close, volume: Math.floor(Math.random() * 800 + 100), timestamp: now };
      state.candles = [...state.candles.slice(-199), candle];
      this.candleOpen.set(pair.id, close);
      this.candleHigh.set(pair.id, close);
      this.candleLow.set(pair.id, close);
    }
  }

  start() {
    if (this.tickInterval) return;
    this.tickInterval = setInterval(() => this.tick(), TRADING_CONFIG.feed.tickIntervalMs);
    this.candleInterval = setInterval(() => this.closeCandle(), TRADING_CONFIG.feed.candleIntervalMs);
  }

  stop() {
    if (this.tickInterval) { clearInterval(this.tickInterval); this.tickInterval = null; }
    if (this.candleInterval) { clearInterval(this.candleInterval); this.candleInterval = null; }
  }

  subscribe(cb: TickCallback) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  getState(pairId: string): PairFeedState | undefined {
    return this.state.get(pairId);
  }

  getAllStates(): Map<string, PairFeedState> {
    return this.state;
  }

  getCloses(pairId: string): number[] {
    const state = this.state.get(pairId);
    return state ? state.candles.map((c) => c.close) : [];
  }

  getCurrentPrice(pairId: string): number {
    return this.state.get(pairId)?.currentPrice ?? 0;
  }
}

export const priceFeed = new PriceFeedService();
