/**
 * OANDA Practice REST API client for React Native.
 * Handles live price streaming (NDJSON) and order placement.
 * All calls target the fxpractice endpoint — no real money involved.
 */

import { FOREX_PAIRS } from '@/constants/forex-pairs';
import { LiveTick } from './live-feed';

const REST_BASE = 'https://api-fxpractice.oanda.com';
const STREAM_BASE = 'https://stream-fxpractice.oanda.com';
// OANDA uses underscore notation: EUR_USD
const ID_TO_OANDA = Object.fromEntries(
  FOREX_PAIRS.map((p) => [p.id, p.symbol.replace('/', '_')])
);

type TickCallback = (tick: LiveTick) => void;

export interface OandaOrderResult {
  orderId: string | null;
  error?: string;
}

class OandaTradeService {
  private token = '';
  private accountId = '';
  private subscribers: Set<TickCallback> = new Set();
  private streamController: AbortController | null = null;
  private isStreaming = false;

  configure(token: string, accountId: string) {
    this.token = token;
    this.accountId = accountId;
  }

  subscribe(cb: TickCallback): () => void {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  async startStream(): Promise<void> {
    if (this.isStreaming || !this.token || !this.accountId) return;
    this.isStreaming = true;
    this.streamController = new AbortController();

    const instruments = FOREX_PAIRS.map((p) => ID_TO_OANDA[p.id]).join(',');
    const url = `${STREAM_BASE}/v3/accounts/${this.accountId}/pricing/stream?instruments=${instruments}`;

    try {
      const resp = await fetch(url, {
        headers: { Authorization: `Bearer ${this.token}` },
        signal: this.streamController.signal,
      });

      if (!resp.ok || !resp.body) {
        this.isStreaming = false;
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const msg = JSON.parse(line);
            if (msg.type === 'PRICE' && msg.instrument && msg.asks?.[0]?.price) {
              const mid = (Number(msg.bids[0].price) + Number(msg.asks[0].price)) / 2;
              const oandaSym = msg.instrument as string; // e.g. "EUR_USD"
              const pairId = FOREX_PAIRS.find(
                (p) => ID_TO_OANDA[p.id] === oandaSym
              )?.id;
              if (pairId) {
                const tick: LiveTick = { pairId, price: mid, timestamp: Date.now() };
                this.subscribers.forEach((cb) => cb(tick));
              }
            }
          } catch {}
        }
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        // Re-attempt after delay
        this.isStreaming = false;
        setTimeout(() => this.startStream(), 5_000);
        return;
      }
    }
    this.isStreaming = false;
  }

  stopStream() {
    this.streamController?.abort();
    this.streamController = null;
    this.isStreaming = false;
  }

  async placeOrder(
    pairId: string,
    direction: 'BUY' | 'SELL',
    lots: number
  ): Promise<OandaOrderResult> {
    if (!this.token || !this.accountId) {
      return { orderId: null, error: 'OANDA credentials not configured' };
    }
    const instrument = ID_TO_OANDA[pairId];
    if (!instrument) return { orderId: null, error: 'Unknown pair' };

    // OANDA units: positive = BUY, negative = SELL; 1 lot = 100,000 units
    const units = Math.round(lots * 100_000) * (direction === 'BUY' ? 1 : -1);

    try {
      const resp = await fetch(`${REST_BASE}/v3/accounts/${this.accountId}/orders`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order: {
            type: 'MARKET',
            instrument,
            units: String(units),
            timeInForce: 'FOK',
            positionFill: 'DEFAULT',
          },
        }),
      });
      const data = await resp.json();
      if (data.orderFillTransaction?.id) {
        return { orderId: data.orderFillTransaction.id };
      }
      return { orderId: null, error: data.errorMessage ?? 'Order rejected' };
    } catch (err: any) {
      return { orderId: null, error: err?.message ?? 'Network error' };
    }
  }

  async fetchOpenPositions(): Promise<{ pairId: string; direction: 'BUY' | 'SELL'; units: number; oandaId: string }[]> {
    if (!this.token || !this.accountId) return [];
    try {
      const resp = await fetch(`${REST_BASE}/v3/accounts/${this.accountId}/openTrades`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      const data = await resp.json();
      return (data.trades ?? []).map((t: any) => {
        const oandaSym = t.instrument as string;
        const pairId = FOREX_PAIRS.find((p) => ID_TO_OANDA[p.id] === oandaSym)?.id ?? oandaSym;
        const units = Number(t.currentUnits);
        return {
          pairId,
          direction: (units > 0 ? 'BUY' : 'SELL') as 'BUY' | 'SELL',
          units: Math.abs(units),
          oandaId: t.id as string,
        };
      });
    } catch {
      return [];
    }
  }
}

export const oandaTrade = new OandaTradeService();
