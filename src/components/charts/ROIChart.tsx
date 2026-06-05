import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { Colors } from '../../constants/theme';
import { EquityPoint } from '../../store/portfolio-store';

interface ROIChartProps {
  data: EquityPoint[];
  height?: number;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

export function ROIChart({ data, height = 160 }: ROIChartProps) {
  if (!data || data.length < 2) return <View style={{ height }} />;

  const chartData = data.map((p) => ({ value: p.value }));
  const first = data[0].value;
  const last = data[data.length - 1].value;
  const isPositive = last >= first;
  const color = isPositive ? Colors.profit : Colors.loss;

  return (
    <View style={[styles.container, { height }]} pointerEvents="none">
      <LineChart
        data={chartData}
        width={SCREEN_WIDTH - 48}
        height={height}
        hideDataPoints
        hideYAxisText
        hideAxesAndRules
        curved
        color={color}
        thickness={2}
        initialSpacing={0}
        endSpacing={0}
        noOfSections={4}
        adjustToWidth
        areaChart
        startFillColor={color}
        endFillColor="transparent"
        startOpacity1={0.2}
        endOpacity1={0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
