import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card } from './Card';
import { AppText } from '@/components/common/Text';
import { Badge } from '@/components/common/Badge';
import { colors, spacing } from '@/theme';
import { formatDate, urgencyLabel } from '@/utils/format';
import type { PropertyCase } from '@/types';

type Props = {
  item: PropertyCase;
  onPress?: () => void;
};

export function CaseCard({ item, onPress }: Props) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <AppText variant="bodyMedium" style={styles.title} numberOfLines={2}>
          {item.title}
        </AppText>
        {item.urgency ? (
          <Badge label={urgencyLabel(item.urgency)} urgency={item.urgency} />
        ) : (
          <Badge label={item.status.replace(/_/g, ' ')} />
        )}
      </View>
      <AppText variant="caption" muted style={styles.meta}>
        {item.category.replace(/_/g, ' ')} · {formatDate(item.updatedAt)}
      </AppText>
      {item.description ? (
        <AppText variant="bodySmall" muted numberOfLines={2} style={styles.desc}>
          {item.description}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
  },
  meta: {
    marginTop: spacing.sm,
    textTransform: 'capitalize',
  },
  desc: {
    marginTop: spacing.sm,
  },
});
