import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import {
  displayCheckTitle,
  flowLabel,
  formatRequestListDate,
  listStatusBadge,
  requestProgress,
} from '@/utils/requestUi';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import type { ServiceRequest } from '@/types';

type Props = {
  request: ServiceRequest;
  onPress: () => void;
  style?: ViewStyle;
};

const DOT_COUNT = 5;

function requestPlace(request: ServiceRequest): string {
  const area = request.area.trim();
  const city = request.city.trim();
  if (!area || area.toLowerCase() === city.toLowerCase()) return city;
  return `${area}, ${city}`;
}

export function RequestCard({ request, onPress, style }: Props) {
  const progress = requestProgress(request);
  const isVisit = request.status === 'visit_scheduled';

  return (
    <WhiteCard bordered onPress={onPress} style={style ? { ...styles.card, ...style } : styles.card}>
      <View style={styles.top}>
        <Text style={styles.id}>
          {request.id} · {flowLabel(request.flow)}
        </Text>
        <View style={[styles.statusPill, isVisit && styles.statusPillNavy]}>
          <Text style={[styles.statusText, isVisit && styles.statusTextLight]}>
            {listStatusBadge(request)}
          </Text>
        </View>
      </View>
      <Text style={styles.title}>{displayCheckTitle(request.checkTitle)}</Text>
      <Text style={styles.meta}>
        {requestPlace(request)} · {formatRequestListDate(request.createdAt)}
      </Text>
      <View style={styles.progressRow}>
        <View style={styles.dots}>
          {Array.from({ length: DOT_COUNT }, (_, i) => i + 1).map((dot) => (
            <View
              key={dot}
              style={[styles.dot, dot <= progress.filled && styles.dotActive]}
            />
          ))}
        </View>
        <Text style={styles.progressLabel}>{progress.label}</Text>
      </View>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  id: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.2,
  },
  statusPill: {
    backgroundColor: colors.brand.light,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusPillNavy: {
    backgroundColor: colors.brand.navy,
  },
  statusText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
  },
  statusTextLight: {
    color: colors.white,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    color: colors.brand.navy,
  },
  meta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.secondary,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border.light,
  },
  dotActive: {
    backgroundColor: colors.brand.electric,
  },
  progressLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.navy,
  },
});
