import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';

interface RiskMeterProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
}

export function RiskMeter({ value, min = 1, max = 3, label = 'Risk per trade' }: RiskMeterProps) {
  const pct = ((value - min) / (max - min)) * 100;
  const color = pct < 34 ? Colors.profit : pct < 67 ? Colors.warning : Colors.loss;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, { color }]}>{value}%</Text>
      </View>
      <View style={styles.track}>
        <View
          style={[styles.fill, { width: `${pct}%` as any, backgroundColor: color }]}
        />
      </View>
      <View style={styles.ticks}>
        <Text style={styles.tick}>{min}%</Text>
        <Text style={styles.tick}>{max}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: Colors.textMuted,
    fontSize: Typography.size.sm,
  },
  value: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontMono,
  },
  track: {
    height: 6,
    backgroundColor: Colors.bgCardAlt,
    borderRadius: Radius.full,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  fill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  ticks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tick: {
    color: Colors.textMuted,
    fontSize: Typography.size.xs,
  },
});
