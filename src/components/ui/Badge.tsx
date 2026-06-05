import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';

type BadgeVariant = 'profit' | 'loss' | 'neutral' | 'warning' | 'buy' | 'sell' | 'hold';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
  size?: 'sm' | 'md';
}

const variantColors: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  profit: { bg: 'rgba(0,255,65,0.12)', text: Colors.profit, border: 'rgba(0,255,65,0.3)' },
  loss: { bg: 'rgba(255,51,51,0.12)', text: Colors.loss, border: 'rgba(255,51,51,0.3)' },
  neutral: { bg: 'rgba(136,136,136,0.12)', text: Colors.neutral, border: 'rgba(136,136,136,0.3)' },
  warning: { bg: 'rgba(255,170,0,0.12)', text: Colors.warning, border: 'rgba(255,170,0,0.3)' },
  buy: { bg: 'rgba(0,255,65,0.15)', text: Colors.profit, border: 'rgba(0,255,65,0.4)' },
  sell: { bg: 'rgba(255,51,51,0.15)', text: Colors.loss, border: 'rgba(255,51,51,0.4)' },
  hold: { bg: 'rgba(136,136,136,0.15)', text: Colors.neutral, border: 'rgba(136,136,136,0.4)' },
};

export function Badge({ label, variant = 'neutral', style, size = 'sm' }: BadgeProps) {
  const colors = variantColors[variant];
  return (
    <View
      style={[
        styles.badge,
        size === 'md' && styles.badgeMd,
        { backgroundColor: colors.bg, borderColor: colors.border },
        style,
      ]}
    >
      <Text style={[styles.text, size === 'md' && styles.textMd, { color: colors.text }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeMd: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  text: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.5,
  },
  textMd: {
    fontSize: Typography.size.sm,
  },
});
