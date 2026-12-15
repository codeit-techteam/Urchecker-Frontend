import React, { useMemo } from 'react';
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

/** Needle angle in degrees (math coords: 180 = left, 270 = up, 360 = right). */
const NEEDLE_BY_LEVEL: Record<RequestReportSummary['gaugeLevel'], number> = {
  LOW: 205,
  OK: 250,
  STRONG: 310,
};

const SIZE = 240;
const STROKE = 24;
const RADIUS = (SIZE - STROKE) / 2;
const CX = SIZE / 2;
const CY = SIZE / 2 + 10;

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function pointOnArc(angle: number, radius = RADIUS) {
  return {
    x: CX + radius * Math.cos(toRad(angle)),
    y: CY + radius * Math.sin(toRad(angle)),
  };
}

function arcPath(startAngle: number, endAngle: number) {
  const start = pointOnArc(startAngle);
  const end = pointOnArc(endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${large} 1 ${end.x} ${end.y}`;
}

export function ReportGauge({
  level,
  bearingCapacity,
  requiredCapacity,
  unit,
  style,
}: Props) {
  const needleAngle = NEEDLE_BY_LEVEL[level] ?? NEEDLE_BY_LEVEL.OK;
  const tip = pointOnArc(needleAngle, RADIUS * 0.72);
  const svgHeight = Math.round(SIZE * 0.62);
  const viewHeight = Math.round(SIZE * 0.64);

  const arcs = useMemo(
    () => [
      { d: arcPath(180, 228), color: colors.brand.secondary },
      { d: arcPath(228, 276), color: colors.brand.electric },
      { d: arcPath(276, 324), color: colors.brand.navy },
    ],
    [],
  );

  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.gaugeBox}>
        <Svg
          width={SIZE}
          height={svgHeight}
          viewBox={`0 0 ${SIZE} ${viewHeight}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Track behind segments for clearer edges */}
          <Path
            d={arcPath(180, 324)}
            stroke={colors.brand.light}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
          {arcs.map((arc) => (
            <Path
              key={arc.d}
              d={arc.d}
              stroke={arc.color}
              strokeWidth={STROKE}
              strokeLinecap="butt"
              fill="none"
            />
          ))}
          <Line
            x1={CX}
            y1={CY}
            x2={tip.x}
            y2={tip.y}
            stroke={colors.brand.navy}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Circle cx={CX} cy={CY} r={7} fill={colors.brand.navy} />
        </Svg>
      </View>

      <View style={styles.labels}>
        <Text style={[styles.label, level === 'LOW' && styles.labelActive]}>Low</Text>
        <Text style={[styles.label, level === 'OK' && styles.labelActive]}>OK</Text>
        <Text style={[styles.label, level === 'STRONG' && styles.labelActive]}>Strong</Text>
      </View>

      <Text style={styles.metric}>
        Your value{' '}
        <Text style={styles.metricStrong}>
          {bearingCapacity} {unit}
        </Text>
        {' · '}Required {requiredCapacity} {unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    width: '100%',
  },
  gaugeBox: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: Math.round(SIZE * 0.62),
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: SIZE * 0.88,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.secondary,
  },
  labelActive: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.navy,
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
