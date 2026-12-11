import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { ChatMessageBubble } from '@/components/chat/ChatMessageBubble';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { ChatTypingIndicator } from '@/components/chat/ChatTypingIndicator';
import { SuggestedQuestionChip } from '@/components/ask/SuggestedQuestionChip';
import { CHAT_FOLLOW_UPS } from '@/services/ask/ask.mock';
import {
  useCallbackStore,
  useConversationStore,
} from '@/store';
import type { ChatMessage, SuggestedAction } from '@/types';
import { colors, fontFamilies, spacing } from '@/theme';

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    seed?: string;
    conversationId?: string;
    autoSend?: string;
  }>();

  const conversations = useConversationStore((s) => s.conversations);
  const activeConversationId = useConversationStore((s) => s.activeConversationId);
  const isTyping = useConversationStore((s) => s.isTyping);
  const isSending = useConversationStore((s) => s.isSending);
  const sendError = useConversationStore((s) => s.sendError);
  const disclaimer = useConversationStore((s) => s.disclaimer);
  const pendingAttachments = useConversationStore((s) => s.pendingAttachments);
  const sendMessage = useConversationStore((s) => s.sendMessage);
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation);
  const addPendingAttachment = useConversationStore((s) => s.addPendingAttachment);
  const removePendingAttachment = useConversationStore((s) => s.removePendingAttachment);
  const clearSendError = useConversationStore((s) => s.clearSendError);
  const hydrateFromChat = useCallbackStore((s) => s.hydrateFromChat);

  const [text, setText] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const seeded = useRef(false);

  const activeConversation = useMemo(() => {
    const id = params.conversationId || activeConversationId;
    if (!id) return null;
    return conversations.find((c) => c.id === id) ?? null;
  }, [conversations, activeConversationId, params.conversationId]);

  const messages = activeConversation?.messages ?? [];

  useEffect(() => {
    if (params.conversationId && typeof params.conversationId === 'string') {
      setActiveConversation(params.conversationId);
    }
  }, [params.conversationId, setActiveConversation]);

  useEffect(() => {
    if (seeded.current) return;
    if (params.seed && typeof params.seed === 'string' && params.autoSend === '1') {
      seeded.current = true;
      void sendMessage(params.seed);
    }
  }, [params.seed, params.autoSend, sendMessage]);

  useEffect(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length, isTyping]);

  useEffect(() => {
    if (sendError) {
      Alert.alert('Message not sent', sendError, [
        { text: 'OK', onPress: clearSendError },
      ]);
    }
  }, [sendError, clearSendError]);

  const onSend = async () => {
    const value = text.trim();
    if ((!value && !pendingAttachments.length) || isSending) return;
    setText('');
    await sendMessage(value);
  };

  const onAction = (action: SuggestedAction) => {
    if (action.type === 'talk_to_engineer') {
      const lastUser = [...messages].reverse().find((m) => {
        const role = String(m.role);
        return role === 'USER' || role === 'user';
      });
      hydrateFromChat({
        question: lastUser?.content || lastUser?.text,
        attachments: lastUser?.attachments,
        conversationId: activeConversation?.id,
        topicHint: lastUser?.content || lastUser?.text,
      });
      router.push('/callbacks/book');
      return;
    }
    if (action.type === 'get_check_done') {
      router.push({
        pathname: '/requests/form',
        params: { flow: 'get_it_done', source: 'ask_chat' },
      });
      return;
    }
    if (action.type === 'open_lesson' && action.payload) {
      router.push({ pathname: '/lessons/[id]', params: { id: action.payload } });
      return;
    }
    if (action.type === 'follow_up' && action.payload) {
      void sendMessage(action.payload);
    }
  };

  const followUps =
    [...messages]
      .reverse()
      .find((m) => m.suggestedReplies?.length)?.suggestedReplies ?? [...CHAT_FOLLOW_UPS];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}
      >
        <ChatHeader disclaimer={disclaimer} />

        {messages.length === 0 && !isTyping ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Ask Mr. Checker about cracks, soil tests, quotes or reports.
            </Text>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.list}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            renderItem={({ item }) => (
              <ChatMessageBubble message={item} onAction={onAction} />
            )}
            ListFooterComponent={isTyping ? <ChatTypingIndicator /> : undefined}
          />
        )}

        <View style={styles.footer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRow}
            keyboardShouldPersistTaps="handled"
          >
            {followUps.map((q) => (
              <SuggestedQuestionChip
                key={q}
                label={q}
                variant="onBlue"
                onPress={() => void sendMessage(q)}
              />
            ))}
          </ScrollView>
          <ChatComposer
            value={text}
            onChangeText={setText}
            onSend={() => void onSend()}
            attachments={pendingAttachments}
            onAddAttachment={addPendingAttachment}
            onRemoveAttachment={removePendingAttachment}
            disabled={isSending}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  flex: { flex: 1 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, flexGrow: 1 },
  empty: {
    flex: 1,
    paddingHorizontal: spacing['2xl'],
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.brand.electric,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    paddingRight: spacing.lg,
  },
});
