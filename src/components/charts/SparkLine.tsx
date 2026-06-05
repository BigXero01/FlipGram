import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { Colors } from '../../constants/theme';

interface SparkLineProps {
  data: number[];
  width?: number;
  height?: number;
  positive?: boolean;
}

export function SparkLine({ data, width = 80, height = 36, positive }: SparkLineProps) {
  if (!data || data.length < 2) return <View style={{ width, height }} />;

  const isUp = positive !== undefined ? positive : data[data.length - 1] >= data[0];
  const color = isUp ? Colors.profit : Colors.loss;

  const chartData = data.map((v) => ({ value: v }));

  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      <LineChart
        data={chartData}
        width={width}
        height={height}
        hideDataPoints
        hideYAxisText
        hideAxesAndRules
        curved
        color={color}
        thickness={1.5}
        startOpacity={0}
        endOpacity={0}
        initialSpacing={0}
        endSpacing={0}
        noOfSections={0}
        adjustToWidth
        areaChart
        startFillColor={color}
        endFillColor="transparent"
        startOpacity1={0.12}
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
