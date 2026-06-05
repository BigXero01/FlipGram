import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { SignalType } from '../../constants/trading-config';

interface SignalBadgeProps {
  signal: SignalType;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
}

const signalConfig: Record<SignalType, { color: string; bg: string; border: string; label: string }> = {
  BUY: { color: Colors.profit, bg: 'rgba(0,255,65,0.12)', border: 'rgba(0,255,65,0.35)', label: '▲ BUY' },
  SELL: { color: Colors.loss, bg: 'rgba(255,51,51,0.12)', border: 'rgba(255,51,51,0.35)', label: '▼ SELL' },
  HOLD: { color: Colors.neutral, bg: 'rgba(136,136,136,0.08)', border: 'rgba(136,136,136,0.25)', label: '◆ HOLD' },
};

export function SignalBadge({ signal, score, size = 'sm' }: SignalBadgeProps) {
  const cfg = signalConfig[signal];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.border }, styles[`size_${size}`]]}>
      <Text style={[styles.label, { color: cfg.color }, styles[`label_${size}`]]}>
        {cfg.label}
      </Text>
      {score !== undefined && (
        <Text style={[styles.score, { color: cfg.color }]}>{score.toFixed(0)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  size_sm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  size_md: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  size_lg: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  label: {
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.5,
  },
  label_sm: { fontSize: Typography.size.xs },
  label_md: { fontSize: Typography.size.sm },
  label_lg: { fontSize: Typography.size.md },
  score: {
    fontSize: Typography.size.xs,
    opacity: 0.7,
  },
});
