import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-gifted-charts';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { FOREX_PAIRS, ForexPair } from '@/constants/forex-pairs';
import { useMarketStore, PairMarketData } from '@/store/market-store';
import { useTradingStore } from '@/store/trading-store';
import { PairRow } from '@/components/trading/PairRow';
import { SignalBadge } from '@/components/trading/SignalBadge';
import { formatCurrency, formatPriceForPair, formatPercent } from '@/utils/formatters';
import { priceFeed } from '@/services/price-feed';

const { width: SCREEN_W } = Dimensions.get('window');

function PairDetailModal({
  pair,
  data,
  onClose,
}: {
  pair: ForexPair;
  data: PairMarketData;
  onClose: () => void;
}) {
  const signals = useTradingStore((s) => s.signals);
  const signal = signals[pair.id];
  const insets = useSafeAreaInsets();
  const closes = priceFeed.getCloses(pair.id);
  const isUp = data.changePct24h >= 0;

  const chartData = closes.slice(-60).map((v) => ({ value: v }));

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={styles.modalHandle} />

          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalSymbol}>
                {pair.emoji} {pair.symbol}
              </Text>
              <Text style={styles.modalName}>{pair.displayName}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Price */}
          <View style={styles.modalPriceRow}>
            <Text style={styles.modalPrice}>{formatPriceForPair(data.currentPrice, pair.id)}</Text>
            <Text style={[styles.modalChange, { color: isUp ? Colors.profit : Colors.loss }]}>
              {formatPercent(data.changePct24h)}
            </Text>
          </View>

          {/* Chart */}
          <View style={styles.chartBox}>
            {chartData.length >= 2 && (
              <LineChart
                data={chartData}
                width={SCREEN_W - 64}
                height={140}
                hideDataPoints
                hideYAxisText
                hideAxesAndRules
                curved
                color={isUp ? Colors.profit : Colors.loss}
                thickness={2}
                initialSpacing={0}
                endSpacing={0}
                areaChart
                startFillColor={isUp ? Colors.profit : Colors.loss}
                endFillColor="transparent"
                startOpacity1={0.18}
                endOpacity1={0}
                adjustToWidth
                noOfSections={0}
              />
            )}
          </View>

          {/* 24h Stats */}
          <View style={styles.statsRow}>
            {[
              { label: 'High 24H', value: formatPriceForPair(data.high24h, pair.id) },
              { label: 'Low 24H', value: formatPriceForPair(data.low24h, pair.id) },
              { label: 'Open', value: formatPriceForPair(data.openPrice24h, pair.id) },
            ].map((s) => (
              <View key={s.label} style={styles.statItem}>
                <Text style={styles.statLabel}>{s.label}</Text>
                <Text style={styles.statVal}>{s.value}</Text>
              </View>
            ))}
          </View>

          {/* Signal */}
          {signal && (
            <View style={styles.signalBox}>
              <Text style={styles.signalTitle}>AI SIGNAL</Text>
              <SignalBadge signal={signal.type} score={signal.score} size="lg" />
              <Text style={styles.signalConf}>
                Confidence: {signal.confidence} · Score: {signal.score.toFixed(1)}/100
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default function WatchlistScreen() {
  const insets = useSafeAreaInsets();
  const pairs = useMarketStore((s) => s.pairs);
  const signals = useTradingStore((s) => s.signals);
  const [selectedPair, setSelectedPair] = useState<ForexPair | null>(null);

  const renderItem = useCallback(
    ({ item }: { item: ForexPair }) => {
      const data = pairs[item.id];
      const signal = signals[item.id];
      if (!data) return null;
      return (
        <PairRow
          pair={item}
          data={data}
          signal={signal}
          onPress={() => setSelectedPair(item)}
        />
      );
    },
    [pairs, signals]
  );

  const liveCount = FOREX_PAIRS.filter((p) => pairs[p.id]).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Markets</Text>
          <Text style={styles.subtitle}>FOREX MAJOR PAIRS</Text>
        </View>
        <View style={styles.liveRow}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>{liveCount}/8 LIVE</Text>
        </View>
      </View>

      <View style={styles.columnLabels}>
        <Text style={[styles.colLabel, { flex: 1 }]}>PAIR</Text>
        <Text style={[styles.colLabel, { width: 80, textAlign: 'center' }]}>TREND</Text>
        <Text style={[styles.colLabel, { minWidth: 90, textAlign: 'right' }]}>PRICE / CHG</Text>
      </View>

      <FlatList
        data={FOREX_PAIRS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Spacing.xxxl }}
      />

      {selectedPair && pairs[selectedPair.id] && (
        <PairDetailModal
          pair={selectedPair}
          data={pairs[selectedPair.id]}
          onClose={() => setSelectedPair(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontWeight: Typography.weight.bold },
  subtitle: { color: Colors.textMuted, fontSize: 9, letterSpacing: 1.5, marginTop: 1 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.greenMatrix },
  liveText: { color: Colors.greenMatrix, fontSize: Typography.size.xs, fontWeight: Typography.weight.bold, letterSpacing: 0.5 },
  columnLabels: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  colLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, letterSpacing: 0.5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.bgSurface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  modalHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.lg },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  modalSymbol: { color: Colors.textPrimary, fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold },
  modalName: { color: Colors.textMuted, fontSize: Typography.size.sm, marginTop: 2 },
  closeBtn: { padding: Spacing.sm },
  closeBtnText: { color: Colors.textMuted, fontSize: Typography.size.lg },
  modalPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.md, marginBottom: Spacing.md },
  modalPrice: { color: Colors.textPrimary, fontSize: 32, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  modalChange: { fontSize: Typography.size.xl, fontWeight: Typography.weight.semibold },
  chartBox: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: Colors.bgCard, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  statItem: { alignItems: 'center' },
  statLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, marginBottom: 4 },
  statVal: { color: Colors.textPrimary, fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, fontFamily: 'monospace' },
  signalBox: { backgroundColor: Colors.bgCard, borderRadius: Radius.md, padding: Spacing.lg, alignItems: 'center', gap: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  signalTitle: { color: Colors.textMuted, fontSize: Typography.size.xs, letterSpacing: 2 },
  signalConf: { color: Colors.textMuted, fontSize: Typography.size.xs },
});
