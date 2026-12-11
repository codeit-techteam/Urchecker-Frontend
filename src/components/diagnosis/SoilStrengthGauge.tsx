import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import type { SoilStrengthLevel } from '@/types/report';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  level?: SoilStrengthLevel;
  caption?: string;
  title?: string;
  showIllustrativeNote?: boolean;
};

const NEEDLE_BY_LEVEL: Record<SoilStrengthLevel, number> = {
  LOW: 200,
  OK: 250,
  STRONG: 300,
};

/** Semi-circle soil strength gauge (LOW / OK / STRONG) for report explain screens. */
export function SoilStrengthGauge({
  level = 'OK',
  caption = 'Safe for a 2-storey house. No extra depth needed.',
  title = 'HOW WE EXPLAIN RESULTS',
  showIllustrativeNote = true,
}: Props) {
  const size = 220;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2 + 8;
  const needleAngle = NEEDLE_BY_LEVEL[level];

  const arcs = useMemo(() => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const arc = (startAngle: number, endAngle: number, color: string) => {
      const x1 = cx + r * Math.cos(toRad(startAngle));
      const y1 = cy + r * Math.sin(toRad(startAngle));
      const x2 = cx + r * Math.cos(toRad(endAngle));
      const y2 = cy + r * Math.sin(toRad(endAngle));
      const large = endAngle - startAngle > 180 ? 1 : 0;
      return (
        <Path
          key={`${startAngle}-${color}`}
          d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="butt"
          fill="none"
        />
      );
    };
    return [
      arc(180, 228, colors.brand.secondary),
      arc(228, 276, colors.brand.electric),
      arc(276, 324, colors.brand.navy),
    ];
  }, [cx, cy, r]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{title}</Text>
      <View style={styles.gaugeBox}>
        <Svg width={size} height={size * 0.55} viewBox={`0 0 ${size} ${size * 0.58}`}>
          {arcs}
          <Line
            x1={cx}
            y1={cy}
            x2={cx + r * 0.72 * Math.cos((needleAngle * Math.PI) / 180)}
            y2={cy + r * 0.72 * Math.sin((needleAngle * Math.PI) / 180)}
            stroke={colors.brand.navy}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <Circle cx={cx} cy={cy} r={6} fill={colors.brand.navy} />
        </Svg>
        <View style={styles.segmentLabels}>
          <Text style={[styles.seg, level === 'LOW' && styles.segActive]}>LOW</Text>
          <Text style={[styles.seg, level === 'OK' && styles.segActive]}>OK</Text>
          <Text style={[styles.seg, level === 'STRONG' && styles.segActive]}>STRONG</Text>
        </View>
      </View>
      <Text style={styles.caption}>{caption}</Text>
      {showIllustrativeNote ? (
        <Text style={styles.note}>Example visualization — not a real assessment</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  label: {
    alignSelf: 'flex-start',
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  gaugeBox: {
    width: '100%',
    alignItems: 'center',
  },
  segmentLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '88%',
    marginTop: -spacing.sm,
  },
  seg: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.text.secondary,
    textTransform: 'uppercase',
  },
  segActive: {
    color: colors.brand.navy,
    fontFamily: fontFamilies.bold,
  },
  caption: {
    marginTop: spacing.md,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.brand.navy,
    textAlign: 'center',
  },
  note: {
    marginTop: spacing.xs,
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
