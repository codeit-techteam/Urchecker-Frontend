import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { ChatSuggestedActions } from '@/components/chat/ChatSuggestedActions';
import { ChatVideoCard } from '@/components/chat/ChatVideoCard';
import { MessageRole, type ChatMessage, type SuggestedAction } from '@/types';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';

type Props = {
  message: ChatMessage;
  onAction?: (action: SuggestedAction) => void;
};

function isUser(role: ChatMessage['role']): boolean {
  return role === MessageRole.USER || role === 'user';
}

function body(message: ChatMessage): string {
  return message.content || message.text || '';
}

export function ChatMessageBubble({ message, onAction }: Props) {
  const user = isUser(message.role);
  const text = body(message);

  return (
    <View style={[styles.row, user && styles.rowUser]}>
      {!user ? <MrCheckerCharacter expression="explaining" size={36} avatar /> : null}
      <View style={[styles.bubble, user ? styles.bubbleUser : styles.bubbleAi]}>
        {message.attachments?.map((a) =>
          a.type === 'image' && a.uri ? (
            <Image key={a.id} source={{ uri: a.uri }} style={styles.attachImage} />
          ) : a.type === 'image' ? (
            <View key={a.id} style={styles.attachPlaceholder}>
              <Text style={styles.attachPlaceholderText}>Photo attached</Text>
            </View>
          ) : null,
        )}
        {text ? <Text style={styles.bubbleText}>{text}</Text> : null}
        {message.videoCard ? (
          <ChatVideoCard
            title={message.videoCard.title}
            durationLabel={message.videoCard.durationLabel}
            lessonId={message.videoCard.lessonId}
          />
        ) : null}
        {!user && message.suggestedActions?.length && onAction ? (
          <ChatSuggestedActions actions={message.suggestedActions} onAction={onAction} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  rowUser: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '78%',
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
    ...shadows.sm,
  },
  bubbleUser: {
    borderBottomRightRadius: 6,
  },
  bubbleAi: {
    borderBottomLeftRadius: 6,
  },
  bubbleText: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.brand.navy,
  },
  attachImage: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.brand.light,
  },
  attachPlaceholder: {
    height: 88,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachPlaceholderText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
});
