import { usePortfolioStore, selectROI, selectTodayPnL, selectWinRate } from '../store/portfolio-store';

export function usePortfolioMetrics() {
  const store = usePortfolioStore();
  return {
    balance: store.balance,
    equity: store.equity,
    unrealizedPnL: store.unrealizedPnL,
    realizedPnL: store.realizedPnL,
    todayPnL: selectTodayPnL(store),
    roi: selectROI(store),
    winRate: selectWinRate(store),
    winCount: store.winCount,
    lossCount: store.lossCount,
    totalTrades: store.winCount + store.lossCount,
    equityHistory: store.equityHistory,
    transactions: store.transactions,
  };
}
