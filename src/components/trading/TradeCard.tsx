import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { OpenTrade } from '../../store/trading-store';
import { formatPriceForPair, formatPnL, formatPips } from '../../utils/formatters';
import { pipsFromPrice } from '../../utils/calculations';
import { getPair } from '../../constants/forex-pairs';
import { Badge } from '../ui/Badge';

interface TradeCardProps {
  trade: OpenTrade;
}

export function TradeCard({ trade }: TradeCardProps) {
  const pair = getPair(trade.pairId);
  const pnlPositive = trade.unrealizedPnL >= 0;
  const pips = pair
    ? pipsFromPrice(trade.entryPrice, trade.currentPrice, trade.direction, pair.pipSize)
    : 0;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.symbol}>{trade.symbol}</Text>
          <Badge label={trade.direction} variant={trade.direction === 'BUY' ? 'buy' : 'sell'} />
        </View>
        <Text style={[styles.pnl, { color: pnlPositive ? Colors.profit : Colors.loss }]}>
          {formatPnL(trade.unrealizedPnL)}
        </Text>
      </View>

      <View style={styles.details}>
        <View style={styles.detail}>
          <Text style={styles.detailLabel}>Entry</Text>
          <Text style={styles.detailValue}>{formatPriceForPair(trade.entryPrice, trade.pairId)}</Text>
        </View>
        <View style={styles.detail}>
          <Text style={styles.detailLabel}>Current</Text>
          <Text style={[styles.detailValue, { color: pnlPositive ? Colors.profit : Colors.loss }]}>
            {formatPriceForPair(trade.currentPrice, trade.pairId)}
          </Text>
        </View>
        <View style={styles.detail}>
          <Text style={styles.detailLabel}>Pips</Text>
          <Text style={[styles.detailValue, { color: pnlPositive ? Colors.profit : Colors.loss }]}>
            {formatPips(pips)}
          </Text>
        </View>
        <View style={styles.detail}>
          <Text style={styles.detailLabel}>Lots</Text>
          <Text style={styles.detailValue}>{trade.lots.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.sltp}>
        <Text style={styles.sltpText}>
          SL: <Text style={{ color: Colors.loss }}>{formatPriceForPair(trade.stopLoss, trade.pairId)}</Text>
          {'  '}
          TP: <Text style={{ color: Colors.profit }}>{formatPriceForPair(trade.takeProfit, trade.pairId)}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  symbol: {
    color: Colors.textPrimary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontMono,
  },
  pnl: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontMono,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  detail: {
    alignItems: 'center',
  },
  detailLabel: {
    color: Colors.textMuted,
    fontSize: Typography.size.xs,
    marginBottom: 2,
  },
  detailValue: {
    color: Colors.textPrimary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
    fontFamily: Typography.fontMono,
  },
  sltp: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.xs,
  },
  sltpText: {
    color: Colors.textMuted,
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontMono,
  },
});
