import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glow?: boolean;
  variant?: 'default' | 'alt';
}

export function Card({ children, style, glow = false, variant = 'default' }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        variant === 'alt' && styles.cardAlt,
        glow && Shadow.glow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardAlt: {
    backgroundColor: Colors.bgCardAlt,
  },
});
