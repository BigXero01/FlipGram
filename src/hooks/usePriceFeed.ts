import { useEffect, useRef } from 'react';
import { priceFeed } from '../services/price-feed';
import { useMarketStore } from '../store/market-store';
import { useTradingStore } from '../store/trading-store';
import { usePortfolioStore } from '../store/portfolio-store';
import { FOREX_PAIRS } from '../constants/forex-pairs';
import { calcPnL } from '../utils/calculations';
import { getPair } from '../constants/forex-pairs';

export function usePriceFeed() {
  const applyTick = useMarketStore((s) => s.applyTick);
  const initMarket = useMarketStore((s) => s.initMarket);
  const updateTradePrices = useTradingStore((s) => s.updateTradePrices);
  const setUnrealizedPnL = usePortfolioStore((s) => s.setUnrealizedPnL);
  const openTrades = useTradingStore((s) => s.openTrades);
  const openTradesRef = useRef(openTrades);
  openTradesRef.current = openTrades;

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

    const unsub = priceFeed.subscribe((tick) => {
      applyTick(tick);
      const prices: Record<string, number> = { [tick.pairId]: tick.mid };
      updateTradePrices(prices);

      const trades = openTradesRef.current;
      let totalUnrealized = 0;
      for (const trade of trades) {
        const pair = getPair(trade.pairId);
        if (!pair) continue;
        const price = tick.pairId === trade.pairId ? tick.mid : trade.currentPrice;
        totalUnrealized += calcPnL(trade.entryPrice, price, trade.direction, trade.lots, pair);
      }
      setUnrealizedPnL(totalUnrealized);
    });

    return () => {
      unsub();
      priceFeed.stop();
    };
  }, []);
}
