import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '@/theme';
import type { RequestReportSummary } from '@/types';

type Props = {
  level: RequestReportSummary['gaugeLevel'];
  bearingCapacity: number;
  requiredCapacity: number;
  unit: string;
  style?: ViewStyle;
};

function needlePoint(level: RequestReportSummary['gaugeLevel']): { x: number; y: number } {
  if (level === 'LOW') return { x: 78, y: 58 };
  if (level === 'STRONG') return { x: 182, y: 58 };
  return { x: 152, y: 48 };
}

export function ReportGauge({
  level,
  bearingCapacity,
  requiredCapacity,
  unit,
  style,
}: Props) {
  const tip = needlePoint(level);

  return (
    <View style={[styles.wrap, style]}>
      <Svg width={260} height={140} viewBox="0 0 260 140">
        <Path
          d="M30 120 A100 100 0 0 1 130 20"
          stroke={colors.brand.light}
          strokeWidth={22}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M30 120 A100 100 0 0 1 95 35"
          stroke={colors.brand.secondary}
          strokeWidth={22}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M95 35 A100 100 0 0 1 165 35"
          stroke={colors.brand.electric}
          strokeWidth={22}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M165 35 A100 100 0 0 1 230 120"
          stroke={colors.brand.navy}
          strokeWidth={22}
          fill="none"
          strokeLinecap="round"
        />
        <Line
          x1="130"
          y1="120"
          x2={tip.x}
          y2={tip.y}
          stroke={colors.brand.navy}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <Circle cx="130" cy="120" r="8" fill={colors.brand.navy} />
      </Svg>
      <View style={styles.labels}>
        <Text style={styles.label}>LOW</Text>
        <Text style={styles.label}>OK</Text>
        <Text style={styles.label}>STRONG</Text>
      </View>
      <Text style={styles.metric}>
        Your value <Text style={styles.metricStrong}>{bearingCapacity} {unit}</Text>
        {' · '}Required {requiredCapacity} {unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 240,
    marginTop: -8,
    marginBottom: spacing.md,
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  metric: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  metricStrong: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.electric,
  },
});
