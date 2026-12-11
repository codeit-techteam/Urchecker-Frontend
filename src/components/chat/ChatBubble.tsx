import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/Text';
import { colors, radius, spacing } from '@/theme';
import { MessageRole, type ChatMessage } from '@/types';

type Props = {
  message: ChatMessage;
};

function isUser(role: ChatMessage['role']): boolean {
  return role === MessageRole.USER || role === 'user';
}

export function ChatBubble({ message }: Props) {
  const user = isUser(message.role);
  const text = message.content || message.text || '';
  return (
    <View style={[styles.row, user && styles.rowUser]}>
      <View style={[styles.bubble, user ? styles.user : styles.assistant]}>
        {!user ? (
          <AppText variant="caption" style={styles.label}>
            Mr. Checker
          </AppText>
        ) : null}
        <AppText
          variant="bodySmall"
          style={{ color: user ? colors.white : colors.text.primary }}
        >
          {text}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  rowUser: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '88%',
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  assistant: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderBottomLeftRadius: 4,
  },
  user: {
    backgroundColor: colors.primary[500],
    borderBottomRightRadius: 4,
  },
  label: {
    color: colors.primary[600],
    marginBottom: spacing.xs,
  },
});
