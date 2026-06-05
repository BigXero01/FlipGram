import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { useTradingStore, ExecutionLog } from '@/store/trading-store';
import { useUserStore } from '@/store/user-store';
import { FOREX_PAIRS } from '@/constants/forex-pairs';
import { useMarketStore } from '@/store/market-store';
import { SignalBadge } from '@/components/trading/SignalBadge';
import { RiskMeter } from '@/components/trading/RiskMeter';
import { SparkLine } from '@/components/charts/SparkLine';
import { TRADING_CONFIG } from '@/constants/trading-config';

function EngineToggle({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isOn) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      glowAnim.stopAnimation();
      Animated.timing(glowAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    }
  }, [isOn]);

  function handlePress() {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }),
    ]).start();
    onToggle();
  }

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.8] });

  return (
    <View style={styles.toggleContainer}>
      <Animated.View
        style={[
          styles.toggleGlow,
          { opacity: glowOpacity, transform: [{ scale: scaleAnim }] },
        ]}
      />
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={[styles.toggleButton, isOn && styles.toggleButtonOn]}
          onPress={handlePress}
          activeOpacity={0.9}
        >
          <Text style={styles.toggleIcon}>{isOn ? '⚡' : '○'}</Text>
        </TouchableOpacity>
      </Animated.View>
      <Text style={[styles.toggleLabel, isOn && styles.toggleLabelOn]}>
        {isOn ? 'ENGINE ACTIVE' : 'ENGINE STANDBY'}
      </Text>
      <Text style={styles.toggleSub}>
        {isOn ? 'Scanning 8 pairs every 5 seconds' : 'Tap to activate auto-trading'}
      </Text>
    </View>
  );
}

function LogEntry({ item }: { item: ExecutionLog }) {
  const colors: Record<string, string> = {
    INFO: Colors.textMuted,
    TRADE: Colors.profit,
    SIGNAL: Colors.greenDim,
    WARN: Colors.warning,
  };
  const d = new Date(item.timestamp);
  const time = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
  return (
    <View style={styles.logEntry}>
      <Text style={styles.logTime}>{time}</Text>
      <Text style={[styles.logMsg, { color: colors[item.type] ?? Colors.textMuted }]} numberOfLines={2}>
        {item.message}
      </Text>
    </View>
  );
}

export default function EngineScreen() {
  const insets = useSafeAreaInsets();
  const { isEngineOn, toggleEngine, signals, executionLog } = useTradingStore();
  const { preferences, updatePreferences } = useUserStore();
  const pairData = useMarketStore((s) => s.pairs);

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>AI Engine</Text>
        <Text style={styles.subtitle}>AUTOMATED STRATEGY</Text>
      </View>

      {/* Engine Toggle */}
      <View style={styles.section}>
        <EngineToggle isOn={isEngineOn} onToggle={toggleEngine} />
      </View>

      {/* Risk Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Risk Controls</Text>
        <View style={styles.card}>
          <RiskMeter
            value={preferences.riskPercent}
            min={TRADING_CONFIG.risk.minRiskPercent}
            max={TRADING_CONFIG.risk.maxRiskPercent}
          />
          <View style={styles.riskButtons}>
            {[1, 1.5, 2, 2.5, 3].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.riskChip, preferences.riskPercent === v && styles.riskChipActive]}
                onPress={() => updatePreferences({ riskPercent: v })}
              >
                <Text style={[styles.riskChipText, preferences.riskPercent === v && styles.riskChipTextActive]}>
                  {v}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.riskInfo}>
            <View style={styles.riskInfoRow}>
              <Text style={styles.riskInfoLabel}>Stop Loss</Text>
              <Text style={styles.riskInfoValue}>{preferences.slPips} pips</Text>
            </View>
            <View style={styles.riskInfoRow}>
              <Text style={styles.riskInfoLabel}>Take Profit</Text>
              <Text style={styles.riskInfoValue}>{preferences.tpPips} pips</Text>
            </View>
            <View style={styles.riskInfoRow}>
              <Text style={styles.riskInfoLabel}>Max Trades</Text>
              <Text style={styles.riskInfoValue}>{TRADING_CONFIG.risk.maxConcurrentTrades}</Text>
            </View>
            <View style={styles.riskInfoRow}>
              <Text style={styles.riskInfoLabel}>Daily Loss Limit</Text>
              <Text style={[styles.riskInfoValue, { color: Colors.warning }]}>
                {TRADING_CONFIG.risk.dailyLossLimitPercent}%
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Signal Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Live Signals</Text>
        <View style={styles.signalGrid}>
          {FOREX_PAIRS.map((pair) => {
            const signal = signals[pair.id];
            const data = pairData[pair.id];
            return (
              <View key={pair.id} style={styles.signalCard}>
                <Text style={styles.signalPair}>{pair.symbol}</Text>
                {data && (
                  <SparkLine data={data.priceHistory} width={60} height={24} positive={data.changePct24h >= 0} />
                )}
                {signal ? (
                  <SignalBadge signal={signal.type} score={signal.score} size="sm" />
                ) : (
                  <Text style={styles.noSignal}>—</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Execution Log */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Execution Log</Text>
        <View style={styles.logContainer}>
          {executionLog.length === 0 ? (
            <Text style={styles.noLogText}>Engine log will appear here when active.</Text>
          ) : (
            executionLog.slice(0, 20).map((entry) => (
              <LogEntry key={entry.id} item={entry} />
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  content: { paddingBottom: 100 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontWeight: Typography.weight.bold },
  subtitle: { color: Colors.textMuted, fontSize: 9, letterSpacing: 1.5, marginTop: 1 },
  section: { marginHorizontal: Spacing.lg, marginTop: Spacing.xl },
  sectionTitle: { color: Colors.textSecondary, fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold, letterSpacing: 1, textTransform: 'uppercase', marginBottom: Spacing.md },
  card: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
  toggleContainer: { alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.xl },
  toggleGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.greenMatrix,
    top: Spacing.xl,
  },
  toggleButton: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.bgCard,
    borderWidth: 3,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonOn: {
    borderColor: Colors.greenMatrix,
    backgroundColor: Colors.greenDark,
  },
  toggleIcon: { fontSize: 36 },
  toggleLabel: { color: Colors.textMuted, fontSize: Typography.size.md, fontWeight: Typography.weight.bold, letterSpacing: 2 },
  toggleLabelOn: { color: Colors.greenMatrix },
  toggleSub: { color: Colors.textMuted, fontSize: Typography.size.sm, textAlign: 'center' },
  riskButtons: { flexDirection: 'row', gap: Spacing.sm },
  riskChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.bgSurface,
  },
  riskChipActive: { borderColor: Colors.greenMatrix, backgroundColor: Colors.greenDark },
  riskChipText: { color: Colors.textMuted, fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold },
  riskChipTextActive: { color: Colors.greenMatrix },
  riskInfo: { gap: Spacing.sm },
  riskInfoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  riskInfoLabel: { color: Colors.textMuted, fontSize: Typography.size.sm },
  riskInfoValue: { color: Colors.textPrimary, fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold, fontFamily: 'monospace' },
  signalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  signalCard: {
    width: '47.5%',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.xs,
    alignItems: 'flex-start',
  },
  signalPair: { color: Colors.textPrimary, fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  noSignal: { color: Colors.textMuted, fontSize: Typography.size.sm },
  logContainer: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  logEntry: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  logTime: { color: Colors.textMuted, fontSize: Typography.size.xs, fontFamily: 'monospace', minWidth: 60 },
  logMsg: { fontSize: Typography.size.xs, fontFamily: 'monospace', flex: 1 },
  noLogText: { color: Colors.textMuted, fontSize: Typography.size.sm, textAlign: 'center', padding: Spacing.xl },
});
