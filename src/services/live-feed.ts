/**
 * Twelve Data WebSocket live price feed for React Native.
 * Falls back silently if no API key is configured — the simulated
 * price-feed.ts continues running and provides prices regardless.
 */

import { FOREX_PAIRS } from '@/constants/forex-pairs';

export type LiveTick = { pairId: string; price: number; timestamp: number };
type TickCallback = (tick: LiveTick) => void;

const TD_BASE = 'wss://ws.twelvedata.com/v1/quotes/price';
// Map Twelve Data symbol (e.g. "EUR/USD") → our pair id (e.g. "eurusd")
const SYM_TO_ID = Object.fromEntries(FOREX_PAIRS.map((p) => [p.symbol, p.id]));

class LiveFeedService {
  private ws: WebSocket | null = null;
  private apiKey = '';
  private subscribers: Set<TickCallback> = new Set();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private stopped = false;

  connect(apiKey: string) {
    this.apiKey = apiKey;
    this.stopped = false;
    this._open();
  }

  disconnect() {
    this.stopped = true;
    this._clearTimers();
    if (this.ws) {
      try { this.ws.close(); } catch {}
      this.ws = null;
    }
  }

  subscribe(cb: TickCallback): () => void {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  get isConnected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private _open() {
    if (!this.apiKey || this.stopped) return;
    this._clearTimers();
    if (this.ws) { try { this.ws.close(); } catch {} }

    this.ws = new WebSocket(`${TD_BASE}?apikey=${this.apiKey}`);

    this.ws.onopen = () => {
      const symbols = FOREX_PAIRS.map((p) => p.symbol).join(',');
      this.ws!.send(JSON.stringify({ action: 'subscribe', params: { symbols } }));
      // Heartbeat every 10 s to keep the connection alive
      this.pingTimer = setInterval(() => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ action: 'heartbeat' }));
        }
      }, 10_000);
    };

    this.ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data as string);
        if (msg.event === 'price' && msg.symbol && msg.price) {
          const pairId = SYM_TO_ID[msg.symbol];
          if (pairId) {
            const tick: LiveTick = { pairId, price: Number(msg.price), timestamp: Date.now() };
            this.subscribers.forEach((cb) => cb(tick));
          }
        }
      } catch {}
    };

    this.ws.onerror = () => {};

    this.ws.onclose = () => {
      this._clearTimers();
      if (!this.stopped) {
        this.reconnectTimer = setTimeout(() => this._open(), 4_000);
      }
    };
  }

  private _clearTimers() {
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
    if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
  }
}

export const liveFeed = new LiveFeedService();
