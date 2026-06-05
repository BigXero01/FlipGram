import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { useUserStore } from '@/store/user-store';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const MATRIX_CHARS = '01$€¥£₿▲▼◆01010'.split('');
const COLUMNS = 8;

function MatrixColumn({ x, delay }: { x: number; delay: number }) {
  const translateY = useRef(new Animated.Value(-SCREEN_H)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0.06, duration: 300, useNativeDriver: true }),
          Animated.timing(translateY, {
            toValue: SCREEN_H,
            duration: 4000 + Math.random() * 3000,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -SCREEN_H, duration: 0, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const chars = Array.from({ length: 20 }, (_, i) =>
    MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]
  );

  return (
    <Animated.View style={{ position: 'absolute', left: x, top: 0, transform: [{ translateY }], opacity }}>
      {chars.map((c, i) => (
        <Text key={i} style={styles.matrixChar}>{c}</Text>
      ))}
    </Animated.View>
  );
}

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const logoAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const login = useUserStore((s) => s.login);

  useEffect(() => {
    Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.spring(logoAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  function handleStart() {
    login('Trader', 'trader@flipgram.com');
    router.replace('/(tabs)');
  }

  const columnPositions = Array.from({ length: COLUMNS }, (_, i) =>
    (SCREEN_W / COLUMNS) * i + Math.random() * 20
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.xl }]}>
      {columnPositions.map((x, i) => (
        <MatrixColumn key={i} x={x} delay={i * 600} />
      ))}

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
          },
        ]}
      >
        <Text style={styles.logo}>💰</Text>
        <Text style={styles.title}>FlipGram</Text>
        <Text style={styles.tagline}>AI-Powered Forex Trading</Text>

        <View style={styles.features}>
          {['Top 8 Major Pairs', 'Automated AI Engine', 'Zero Minimums'].map((f) => (
            <View key={f} style={styles.featureRow}>
              <Text style={styles.featureDot}>▲</Text>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.bottom, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.ctaButton} onPress={handleStart} activeOpacity={0.8}>
          <Text style={styles.ctaText}>START TRADING</Text>
        </TouchableOpacity>
        <Text style={styles.disclaimer}>
          Simulated trading environment. Past performance does not guarantee future results.
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  matrixChar: {
    color: Colors.greenMatrix,
    fontSize: 14,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  logo: {
    fontSize: 80,
    marginBottom: Spacing.sm,
  },
  title: {
    color: Colors.greenMatrix,
    fontSize: 48,
    fontWeight: Typography.weight.heavy,
    letterSpacing: -1,
    textShadowColor: Colors.greenMatrix,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: Typography.size.lg,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  features: {
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureDot: {
    color: Colors.greenMatrix,
    fontSize: Typography.size.sm,
  },
  featureText: {
    color: Colors.textSecondary,
    fontSize: Typography.size.md,
  },
  bottom: {
    width: '100%',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    alignItems: 'center',
  },
  ctaButton: {
    width: '100%',
    backgroundColor: Colors.greenMatrix,
    paddingVertical: Spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: Colors.greenMatrix,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  ctaText: {
    color: Colors.bgPrimary,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.heavy,
    letterSpacing: 2,
  },
  disclaimer: {
    color: Colors.textMuted,
    fontSize: Typography.size.xs,
    textAlign: 'center',
  },
});
