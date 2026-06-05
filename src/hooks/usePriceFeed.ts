import { useEffect, useRef } from 'react';
import { priceFeed } from '../services/price-feed';
import { liveFeed } from '../services/live-feed';
import { oandaTrade } from '../services/oanda-trade';
import { useMarketStore } from '../store/market-store';
import { useTradingStore } from '../store/trading-store';
import { usePortfolioStore } from '../store/portfolio-store';
import { useUserStore } from '../store/user-store';
import { FOREX_PAIRS, getPair } from '../constants/forex-pairs';
import { calcPnL } from '../utils/calculations';

export function usePriceFeed() {
  const applyTick = useMarketStore((s) => s.applyTick);
  const initMarket = useMarketStore((s) => s.initMarket);
  const updateTradePrices = useTradingStore((s) => s.updateTradePrices);
  const setUnrealizedPnL = usePortfolioStore((s) => s.setUnrealizedPnL);
  const openTrades = useTradingStore((s) => s.openTrades);
  const openTradesRef = useRef(openTrades);
  openTradesRef.current = openTrades;

  const dataSource = useUserStore((s) => s.dataSource);
  const tdApiKey = useUserStore((s) => s.tdApiKey);
  const oandaToken = useUserStore((s) => s.oandaToken);
  const oandaAccountId = useUserStore((s) => s.oandaAccountId);

  // Always start the simulated feed for historical init data and fallback prices
  useEffect(() => {
    const initialData: Parameters<typeof initMarket>[0] = {};
    for (const pair of FOREX_PAIRS) {
      const state = priceFeed.getState(pair.id);
      if (state) {
        initialData[pair.id] = {
          price: state.currentPrice,
          open: state.openPrice24h,
          high: state.high24h,
          low: state.low24h,
          history: state.priceHistory.slice(-20),
        };
      }
    }
    initMarket(initialData);
    priceFeed.start();
    return () => priceFeed.stop();
  }, []);

  // Simulated tick subscription — only applies when source is simulation
  useEffect(() => {
    const unsub = priceFeed.subscribe((tick) => {
      if (dataSource !== 'simulation') return;
      applyTick(tick);
      updateTradePrices({ [tick.pairId]: tick.mid });
      _recomputeUnrealized({ [tick.pairId]: tick.mid });
    });
    return () => { unsub(); };
  }, [dataSource]);

  // Twelve Data live feed
  useEffect(() => {
    if (dataSource !== 'twelvedata' || !tdApiKey) return;
    liveFeed.connect(tdApiKey);
    const unsub = liveFeed.subscribe(({ pairId, price, timestamp }) => {
      applyTick({ pairId, bid: price, ask: price, mid: price, timestamp });
      updateTradePrices({ [pairId]: price });
      _recomputeUnrealized({ [pairId]: price });
    });
    return () => {
      unsub();
      liveFeed.disconnect();
    };
  }, [dataSource, tdApiKey]);

  // OANDA live stream
  useEffect(() => {
    if (dataSource !== 'oanda' || !oandaToken || !oandaAccountId) return;
    oandaTrade.configure(oandaToken, oandaAccountId);
    oandaTrade.startStream();
    const unsub = oandaTrade.subscribe(({ pairId, price, timestamp }) => {
      applyTick({ pairId, bid: price, ask: price, mid: price, timestamp });
      updateTradePrices({ [pairId]: price });
      _recomputeUnrealized({ [pairId]: price });
    });
    return () => {
      unsub();
      oandaTrade.stopStream();
    };
  }, [dataSource, oandaToken, oandaAccountId]);

  function _recomputeUnrealized(updatedPrices: Record<string, number>) {
    const trades = openTradesRef.current;
    let total = 0;
    for (const trade of trades) {
      const pair = getPair(trade.pairId);
      if (!pair) continue;
      const price = updatedPrices[trade.pairId] ?? trade.currentPrice;
      total += calcPnL(trade.entryPrice, price, trade.direction, trade.lots, pair);
    }
    setUnrealizedPnL(total);
  }
}
