import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { usePortfolioMetrics } from '@/hooks/usePortfolio';
import { useTradingStore } from '@/store/trading-store';
import { useMarketStore } from '@/store/market-store';
import { FOREX_PAIRS } from '@/constants/forex-pairs';
import { ROIChart } from '@/components/charts/ROIChart';
import { TradeCard } from '@/components/trading/TradeCard';
import { formatCurrency, formatPercent, formatPnL } from '@/utils/formatters';

const { width: SCREEN_W } = Dimensions.get('window');

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { equity, balance, todayPnL, roi, winRate, totalTrades, equityHistory, unrealizedPnL } =
    usePortfolioMetrics();
  const { isEngineOn, openTrades, toggleEngine } = useTradingStore();
  const pairs = useMarketStore((s) => s.pairs);

  const todayPositive = todayPnL >= 0;
  const roiPositive = roi >= 0;

  const stats = [
    { label: 'Win Rate', value: `${winRate.toFixed(0)}%`, color: winRate >= 50 ? Colors.profit : Colors.loss },
    { label: 'Open Trades', value: String(openTrades.length), color: Colors.textPrimary },
    { label: 'Total Trades', value: String(totalTrades), color: Colors.textPrimary },
    { label: 'ROI', value: formatPercent(roi), color: roiPositive ? Colors.profit : Colors.loss },
  ];

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.logo}>💰</Text>
          <View>
            <Text style={styles.appName}>FlipGram</Text>
            <Text style={styles.headerSub}>AI TRADING ENGINE</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.enginePill, isEngineOn && styles.enginePillOn]}
          onPress={toggleEngine}
          activeOpacity={0.8}
        >
          <View style={[styles.engineDot, isEngineOn && styles.engineDotOn]} />
          <Text style={[styles.enginePillText, isEngineOn && styles.enginePillTextOn]}>
            {isEngineOn ? 'LIVE' : 'OFF'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>PORTFOLIO EQUITY</Text>
        <Text style={styles.balanceValue}>{formatCurrency(equity)}</Text>
        <View style={styles.balanceRow}>
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Cash</Text>
            <Text style={styles.balanceStatValue}>{formatCurrency(balance)}</Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Open P&L</Text>
            <Text style={[styles.balanceStatValue, { color: unrealizedPnL >= 0 ? Colors.profit : Colors.loss }]}>
              {formatPnL(unrealizedPnL)}
            </Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Today</Text>
            <Text style={[styles.balanceStatValue, { color: todayPositive ? Colors.profit : Colors.loss }]}>
              {formatPnL(todayPnL)}
            </Text>
          </View>
        </View>
      </View>

      {/* ROI Chart */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Performance</Text>
          <Text style={[styles.roiLabel, { color: roiPositive ? Colors.profit : Colors.loss }]}>
            {formatPercent(roi)} ALL TIME
          </Text>
        </View>
        <View style={styles.chartWrapper}>
          <ROIChart data={equityHistory} height={150} />
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Open Trades */}
      {openTrades.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Positions</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/portfolio')}>
              <Text style={styles.seeAll}>View All →</Text>
            </TouchableOpacity>
          </View>
          {openTrades.slice(0, 2).map((trade) => (
            <TradeCard key={trade.id} trade={trade} />
          ))}
        </View>
      )}

      {/* Market Snapshot */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Market Snapshot</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/watchlist')}>
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.marketGrid}>
          {FOREX_PAIRS.slice(0, 4).map((pair) => {
            const data = pairs[pair.id];
            if (!data) return null;
            const up = data.changePct24h >= 0;
            return (
              <View key={pair.id} style={styles.marketItem}>
                <Text style={styles.marketSymbol}>{pair.symbol}</Text>
                <Text style={styles.marketPrice}>
                  {data.currentPrice.toFixed(['USDJPY', 'EURJPY'].includes(pair.id) ? 3 : 4)}
                </Text>
                <Text style={[styles.marketChange, { color: up ? Colors.profit : Colors.loss }]}>
                  {formatPercent(data.changePct24h)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  content: { paddingBottom: Spacing.xxxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logo: { fontSize: 28 },
  appName: {
    color: Colors.greenMatrix,
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.heavy,
    letterSpacing: -0.5,
  },
  headerSub: { color: Colors.textMuted, fontSize: 9, letterSpacing: 1.5 },
  enginePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.textMuted,
    backgroundColor: Colors.bgCard,
  },
  enginePillOn: {
    borderColor: Colors.greenMatrix,
    backgroundColor: Colors.greenDark,
  },
  engineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.textMuted },
  engineDotOn: { backgroundColor: Colors.greenMatrix },
  enginePillText: { color: Colors.textMuted, fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  enginePillTextOn: { color: Colors.greenMatrix },
  balanceCard: {
    margin: Spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: Spacing.md,
  },
  balanceLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, letterSpacing: 2 },
  balanceValue: {
    color: Colors.textPrimary,
    fontSize: 40,
    fontWeight: Typography.weight.heavy,
    fontFamily: 'monospace',
    letterSpacing: -1,
  },
  balanceRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  balanceStat: { flex: 1, alignItems: 'center' },
  balanceStatLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, marginBottom: 3 },
  balanceStatValue: { color: Colors.textPrimary, fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, fontFamily: 'monospace' },
  balanceDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  section: { marginHorizontal: Spacing.lg, marginTop: Spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { color: Colors.textPrimary, fontSize: Typography.size.lg, fontWeight: Typography.weight.semibold },
  roiLabel: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  seeAll: { color: Colors.greenMatrix, fontSize: Typography.size.sm },
  chartWrapper: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  statsGrid: { flexDirection: 'row', marginHorizontal: Spacing.lg, marginTop: Spacing.lg, gap: Spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  statValue: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  statLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, textAlign: 'center' },
  marketGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  marketItem: {
    flex: 1,
    minWidth: (SCREEN_W - Spacing.lg * 2 - Spacing.sm) / 2,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  marketSymbol: { color: Colors.textMuted, fontSize: Typography.size.xs, fontWeight: Typography.weight.medium },
  marketPrice: { color: Colors.textPrimary, fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  marketChange: { fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold },
});
