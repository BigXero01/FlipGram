import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { useTradingStore, ClosedTrade } from '@/store/trading-store';
import { usePortfolioMetrics } from '@/hooks/usePortfolio';
import { TradeCard } from '@/components/trading/TradeCard';
import { Badge } from '@/components/ui/Badge';
import { formatPnL, formatPercent, formatDate, formatCurrency } from '@/utils/formatters';

type Tab = 'open' | 'history' | 'analytics';

function ClosedTradeRow({ trade }: { trade: ClosedTrade }) {
  const won = trade.realizedPnL >= 0;
  return (
    <View style={styles.histRow}>
      <View style={styles.histLeft}>
        <View style={styles.histHeaderRow}>
          <Text style={styles.histSymbol}>{trade.symbol}</Text>
          <Badge label={trade.direction} variant={trade.direction === 'BUY' ? 'buy' : 'sell'} />
          <Badge label={trade.closeReason} variant={trade.closeReason === 'TP' ? 'profit' : trade.closeReason === 'SL' ? 'loss' : 'neutral'} />
        </View>
        <Text style={styles.histDate}>{formatDate(trade.closedAt)}</Text>
      </View>
      <View style={styles.histRight}>
        <Text style={[styles.histPnL, { color: won ? Colors.profit : Colors.loss }]}>
          {formatPnL(trade.realizedPnL)}
        </Text>
        <Text style={[styles.histPips, { color: won ? Colors.profit : Colors.loss }]}>
          {trade.pips >= 0 ? '+' : ''}{trade.pips.toFixed(1)} pips
        </Text>
      </View>
    </View>
  );
}

export default function PortfolioScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('open');
  const { openTrades, closedTrades } = useTradingStore();
  const { equity, realizedPnL, todayPnL, roi, winRate, totalTrades, winCount, lossCount } = usePortfolioMetrics();

  const tabs: { key: Tab; label: string }[] = [
    { key: 'open', label: `Open (${openTrades.length})` },
    { key: 'history', label: 'History' },
    { key: 'analytics', label: 'Analytics' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Portfolio</Text>
        <Text style={styles.subtitle}>POSITIONS & HISTORY</Text>
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Equity</Text>
          <Text style={styles.summaryValue}>{formatCurrency(equity)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Realized P&L</Text>
          <Text style={[styles.summaryValue, { color: realizedPnL >= 0 ? Colors.profit : Colors.loss }]}>
            {formatPnL(realizedPnL)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>ROI</Text>
          <Text style={[styles.summaryValue, { color: roi >= 0 ? Colors.profit : Colors.loss }]}>
            {formatPercent(roi)}
          </Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'open' && (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {openTrades.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>◎</Text>
              <Text style={styles.emptyTitle}>No Open Positions</Text>
              <Text style={styles.emptyText}>
                Enable the AI Engine to start automated trading.
              </Text>
            </View>
          ) : (
            openTrades.map((trade) => <TradeCard key={trade.id} trade={trade} />)
          )}
        </ScrollView>
      )}

      {activeTab === 'history' && (
        <FlatList
          data={closedTrades}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ClosedTradeRow trade={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>◈</Text>
              <Text style={styles.emptyTitle}>No Trade History</Text>
              <Text style={styles.emptyText}>Closed trades will appear here.</Text>
            </View>
          }
        />
      )}

      {activeTab === 'analytics' && (
        <ScrollView contentContainerStyle={styles.analyticsContent} showsVerticalScrollIndicator={false}>
          <View style={styles.analyticsGrid}>
            {[
              { label: 'Win Rate', value: `${winRate.toFixed(1)}%`, color: winRate >= 50 ? Colors.profit : Colors.loss },
              { label: 'Total Trades', value: String(totalTrades), color: Colors.textPrimary },
              { label: 'Wins', value: String(winCount), color: Colors.profit },
              { label: 'Losses', value: String(lossCount), color: Colors.loss },
              { label: "Today's P&L", value: formatPnL(todayPnL), color: todayPnL >= 0 ? Colors.profit : Colors.loss },
              { label: 'All-Time ROI', value: formatPercent(roi), color: roi >= 0 ? Colors.profit : Colors.loss },
            ].map((item) => (
              <View key={item.label} style={styles.analyticsCard}>
                <Text style={[styles.analyticsValue, { color: item.color }]}>{item.value}</Text>
                <Text style={styles.analyticsLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* Win/Loss Bar */}
          {totalTrades > 0 && (
            <View style={styles.wlSection}>
              <Text style={styles.wlTitle}>Win / Loss Distribution</Text>
              <View style={styles.wlBar}>
                <View style={[styles.wlFill, styles.wlWin, { flex: winCount || 0.01 }]} />
                <View style={[styles.wlFill, styles.wlLoss, { flex: lossCount || 0.01 }]} />
              </View>
              <View style={styles.wlLabels}>
                <Text style={styles.wlWinLabel}>{winCount} wins</Text>
                <Text style={styles.wlLossLabel}>{lossCount} losses</Text>
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontWeight: Typography.weight.bold },
  subtitle: { color: Colors.textMuted, fontSize: 9, letterSpacing: 1.5, marginTop: 1 },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  summaryItem: { flex: 1, padding: Spacing.md, alignItems: 'center' },
  summaryLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, marginBottom: 4 },
  summaryValue: { color: Colors.textPrimary, fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.greenMatrix },
  tabText: { color: Colors.textMuted, fontSize: Typography.size.sm, fontWeight: Typography.weight.medium },
  tabTextActive: { color: Colors.greenMatrix, fontWeight: Typography.weight.bold },
  listContent: { padding: Spacing.lg, paddingBottom: 100 },
  analyticsContent: { padding: Spacing.lg, paddingBottom: 100 },
  analyticsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl },
  analyticsCard: {
    width: '47.5%',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
    alignItems: 'center',
  },
  analyticsValue: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  analyticsLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, textAlign: 'center' },
  wlSection: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  wlTitle: { color: Colors.textSecondary, fontSize: Typography.size.sm, marginBottom: Spacing.md, fontWeight: Typography.weight.semibold },
  wlBar: { flexDirection: 'row', height: 12, borderRadius: Radius.full, overflow: 'hidden', gap: 2 },
  wlFill: { borderRadius: Radius.full },
  wlWin: { backgroundColor: Colors.profit },
  wlLoss: { backgroundColor: Colors.loss },
  wlLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
  wlWinLabel: { color: Colors.profit, fontSize: Typography.size.xs },
  wlLossLabel: { color: Colors.loss, fontSize: Typography.size.xs },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  histLeft: { gap: 4 },
  histHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  histSymbol: { color: Colors.textPrimary, fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  histDate: { color: Colors.textMuted, fontSize: Typography.size.xs },
  histRight: { alignItems: 'flex-end', gap: 3 },
  histPnL: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  histPips: { fontSize: Typography.size.xs, fontFamily: 'monospace' },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxxl, gap: Spacing.md },
  emptyIcon: { fontSize: 48, color: Colors.textMuted },
  emptyTitle: { color: Colors.textSecondary, fontSize: Typography.size.lg, fontWeight: Typography.weight.semibold },
  emptyText: { color: Colors.textMuted, fontSize: Typography.size.sm, textAlign: 'center', maxWidth: 240 },
});
