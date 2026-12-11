import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Line, Path, Polygon, Rect } from 'react-native-svg';
import { colors } from '@/theme';
import type { SoilIllustrationKey } from '@/data/soil-test-slides';

type Props = {
  kind: SoilIllustrationKey;
  style?: ViewStyle;
};

function LoadIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 220 140" preserveAspectRatio="xMidYMid meet">
      <Path
        d="M70 70 L110 38 L150 70 L150 95 L70 95 Z"
        fill="none"
        stroke={colors.brand.electric}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <Rect x="98" y="72" width="24" height="23" fill="none" stroke={colors.brand.electric} strokeWidth="3" />
      <Line x1="40" y1="98" x2="180" y2="98" stroke={colors.brand.electric} strokeWidth="3" strokeLinecap="round" />
      {/* Down arrows into soil */}
      <Line x1="85" y1="104" x2="85" y2="124" stroke={colors.brand.electric} strokeWidth="3" strokeLinecap="round" />
      <Polygon points="85,130 79,120 91,120" fill={colors.brand.electric} />
      <Line x1="110" y1="104" x2="110" y2="124" stroke={colors.brand.electric} strokeWidth="3" strokeLinecap="round" />
      <Polygon points="110,130 104,120 116,120" fill={colors.brand.electric} />
      <Line x1="135" y1="104" x2="135" y2="124" stroke={colors.brand.electric} strokeWidth="3" strokeLinecap="round" />
      <Polygon points="135,130 129,120 141,120" fill={colors.brand.electric} />
    </Svg>
  );
}

function SoilStrengthIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 220 140" preserveAspectRatio="xMidYMid meet">
      <Path
        d="M78 52 L110 28 L142 52 L142 70 L78 70 Z"
        fill="none"
        stroke={colors.brand.electric}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <Line x1="40" y1="74" x2="180" y2="74" stroke={colors.brand.electric} strokeWidth="2.5" />
      {/* Soil layers */}
      <Path
        d="M45 86 Q75 78 110 86 T175 86"
        fill="none"
        stroke={colors.brand.electric}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Path
        d="M45 100 Q80 92 110 100 T175 100"
        fill="none"
        stroke={colors.brand.secondary}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Path
        d="M45 114 Q75 108 110 114 T175 114"
        fill="none"
        stroke={colors.brand.muted}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Support arrows up */}
      <Line x1="90" y1="120" x2="90" y2="78" stroke={colors.brand.electric} strokeWidth="2.5" strokeLinecap="round" />
      <Polygon points="90,72 84,82 96,82" fill={colors.brand.electric} />
      <Line x1="130" y1="120" x2="130" y2="78" stroke={colors.brand.electric} strokeWidth="2.5" strokeLinecap="round" />
      <Polygon points="130,72 124,82 136,82" fill={colors.brand.electric} />
    </Svg>
  );
}

function SafeFoundationIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 220 140" preserveAspectRatio="xMidYMid meet">
      <Path
        d="M78 48 L110 24 L142 48 L142 68 L78 68 Z"
        fill="none"
        stroke={colors.brand.electric}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Foundation slab */}
      <Rect
        x="68"
        y="68"
        width="84"
        height="14"
        rx="2"
        fill={colors.brand.light}
        stroke={colors.brand.electric}
        strokeWidth="3"
      />
      {/* Footings */}
      <Rect x="74" y="82" width="18" height="22" fill="none" stroke={colors.brand.electric} strokeWidth="2.5" />
      <Rect x="128" y="82" width="18" height="22" fill="none" stroke={colors.brand.electric} strokeWidth="2.5" />
      <Line x1="40" y1="106" x2="180" y2="106" stroke={colors.brand.electric} strokeWidth="2.5" strokeLinecap="round" />
      {/* Soil hatching */}
      <Line x1="55" y1="112" x2="70" y2="126" stroke={colors.brand.muted} strokeWidth="2" />
      <Line x1="80" y1="112" x2="95" y2="126" stroke={colors.brand.muted} strokeWidth="2" />
      <Line x1="105" y1="112" x2="120" y2="126" stroke={colors.brand.muted} strokeWidth="2" />
      <Line x1="130" y1="112" x2="145" y2="126" stroke={colors.brand.muted} strokeWidth="2" />
      <Line x1="155" y1="112" x2="170" y2="126" stroke={colors.brand.muted} strokeWidth="2" />
    </Svg>
  );
}

export function SoilIllustration({ kind, style }: Props) {
  return (
    <View style={[styles.wrap, style]}>
      {kind === 'load' && <LoadIllustration />}
      {kind === 'soil-strength' && <SoilStrengthIllustration />}
      {kind === 'safe-foundation' && <SafeFoundationIllustration />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    height: 140,
    backgroundColor: colors.brand.light,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
