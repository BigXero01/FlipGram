import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants/theme';
import { SparkLine } from '../charts/SparkLine';
import { SignalBadge } from './SignalBadge';
import { formatPriceForPair, formatPercent } from '../../utils/formatters';
import { PairMarketData } from '../../store/market-store';
import { TradeSignal } from '../../constants/trading-config';
import { ForexPair } from '../../constants/forex-pairs';

interface PairRowProps {
  pair: ForexPair;
  data: PairMarketData;
  signal?: TradeSignal;
  onPress?: () => void;
}

export const PairRow = memo(function PairRow({ pair, data, signal, onPress }: PairRowProps) {
  const isUp = data.changePct24h >= 0;

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.left}>
        <Text style={styles.emoji}>{pair.emoji}</Text>
        <View>
          <Text style={styles.symbol}>{pair.symbol}</Text>
          <Text style={styles.name} numberOfLines={1}>{pair.displayName}</Text>
        </View>
      </View>

      <View style={styles.center}>
        <SparkLine data={data.priceHistory} positive={isUp} width={72} height={32} />
      </View>

      <View style={styles.right}>
        <Text style={styles.price}>{formatPriceForPair(data.currentPrice, pair.id)}</Text>
        <View style={styles.changeRow}>
          <Text style={[styles.change, { color: isUp ? Colors.profit : Colors.loss }]}>
            {formatPercent(data.changePct24h)}
          </Text>
          {signal && signal.type !== 'HOLD' && (
            <SignalBadge signal={signal.type} size="sm" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  emoji: {
    fontSize: 22,
    width: 32,
    textAlign: 'center',
  },
  symbol: {
    color: Colors.textPrimary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    fontFamily: Typography.fontMono,
  },
  name: {
    color: Colors.textMuted,
    fontSize: Typography.size.xs,
    marginTop: 2,
    maxWidth: 110,
  },
  center: {
    width: 80,
    alignItems: 'center',
  },
  right: {
    alignItems: 'flex-end',
    minWidth: 90,
    gap: 4,
  },
  price: {
    color: Colors.textPrimary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    fontFamily: Typography.fontMono,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  change: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
  },
});
