import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Colors, Typography } from '@/constants/theme';
import { useTradingStore } from '@/store/trading-store';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    dashboard: '⊞',
    markets: '◈',
    engine: '⚡',
    portfolio: '◉',
    wallet: '◎',
  };
  return (
    <Text style={{ fontSize: 20, color: focused ? Colors.greenMatrix : Colors.tabInactive }}>
      {icons[name] ?? '●'}
    </Text>
  );
}

export default function TabLayout() {
  const isEngineOn = useTradingStore((s) => s.isEngineOn);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.tabActive,
        tabBarInactiveTintColor: Colors.tabInactive,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ focused }) => <TabIcon name="dashboard" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: 'Markets',
          tabBarIcon: ({ focused }) => <TabIcon name="markets" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="engine"
        options={{
          title: 'Engine',
          tabBarIcon: ({ focused }) => (
            <View style={styles.engineIconWrap}>
              <TabIcon name="engine" focused={focused || isEngineOn} />
              {isEngineOn && <View style={styles.engineDot} />}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="portfolio"
        options={{
          title: 'Portfolio',
          tabBarIcon: ({ focused }) => <TabIcon name="portfolio" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ focused }) => <TabIcon name="wallet" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.bgSurface,
    borderTopColor: Colors.border,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 16,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.medium,
    letterSpacing: 0.3,
  },
  engineIconWrap: {
    position: 'relative',
    alignItems: 'center',
  },
  engineDot: {
    position: 'absolute',
    top: -2,
    right: -6,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.greenMatrix,
  },
});
