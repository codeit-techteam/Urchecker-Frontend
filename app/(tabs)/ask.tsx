import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar, MessageCircle, Phone, Sparkles } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { AskAIInput } from '@/components/ask/AskAIInput';
import { SuggestedQuestionChip } from '@/components/ask/SuggestedQuestionChip';
import { EngineerActionCard } from '@/components/ask/EngineerActionCard';
import { ConversationCard } from '@/components/ask/ConversationCard';
import { CallbackHistoryCard } from '@/components/ask/CallbackHistoryCard';
import { SUGGESTED_QUESTIONS } from '@/services/ask/ask.mock';
import { contactService } from '@/services/ask/contact.service';
import {
  buildAskHistory,
  useAskStore,
  useCallbackStore,
  useConversationStore,
} from '@/store';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';

const TAB_BAR_HEIGHT = 72;

export default function AskTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const conversations = useConversationStore((s) => s.conversations);
  const callbacks = useCallbackStore((s) => s.callbacks);
  const draftQuestion = useAskStore((s) => s.draftQuestion);
  const draftAttachments = useAskStore((s) => s.draftAttachments);
  const setDraftQuestion = useAskStore((s) => s.setDraftQuestion);
  const setDraftAttachments = useAskStore((s) => s.setDraftAttachments);
  const clearDraft = useAskStore((s) => s.clearDraft);
  const setVoiceUnavailableMessage = useAskStore((s) => s.setVoiceUnavailableMessage);
  const startNewConversation = useConversationStore((s) => s.startNewConversation);
  const setPendingAttachments = useConversationStore((s) => s.setPendingAttachments);

  const history = useMemo(
    () => buildAskHistory(),
    [conversations, callbacks],
  );

  const openChat = (opts?: {
    seed?: string;
    conversationId?: string;
    autoSend?: boolean;
  }) => {
    if (opts?.conversationId) {
      useConversationStore.getState().setActiveConversation(opts.conversationId);
      router.push({
        pathname: '/chat',
        params: { conversationId: opts.conversationId },
      });
      return;
    }

    startNewConversation();
    if (draftAttachments.length) {
      setPendingAttachments(draftAttachments);
    }

    router.push({
      pathname: '/chat',
      params: {
        ...(opts?.seed ? { seed: opts.seed } : {}),
        ...(opts?.autoSend ? { autoSend: '1' } : {}),
      },
    });
  };

  const onSubmitDraft = () => {
    const text = draftQuestion.trim();
    if (!text && !draftAttachments.length) {
      openChat();
      return;
    }
    openChat({ seed: text || 'Please review the attached photo.', autoSend: true });
    clearDraft();
  };

  return (
    <BlueScreen
      edges={['top']}
      contentStyle={[
        styles.content,
        { paddingBottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, 8) + spacing.lg },
      ]}
    >
      <UrCheckerLogo size="md" style={styles.logo} />
      <Text style={styles.sectionLabel}>ASK</Text>

      <WhiteCard style={styles.heroCard} bordered borderVariant="soft">
        <View style={styles.heroTop}>
          <MrCheckerCharacter expression="greeting" size={56} avatar />
          <View style={styles.heroText}>
            <View style={styles.titleRow}>
              <Text style={styles.heroTitle} numberOfLines={1}>
                ASK MR. CHECKER
              </Text>
              <View style={styles.aiPill}>
                <Sparkles size={11} color={colors.white} />
                <Text style={styles.aiPillText}>AI · 24×7</Text>
              </View>
            </View>
            <Text style={styles.heroSub}>Instant answers, in plain words.</Text>
          </View>
        </View>

        <AskAIInput
          value={draftQuestion}
          onChangeText={setDraftQuestion}
          onSubmit={onSubmitDraft}
          attachments={draftAttachments}
          onAttachmentsChange={setDraftAttachments}
          onVoiceUnavailable={setVoiceUnavailableMessage}
        />

        <View style={styles.chips}>
          {SUGGESTED_QUESTIONS.map((q) => (
            <SuggestedQuestionChip
              key={q}
              label={q}
              onPress={() => {
                clearDraft();
                openChat({ seed: q, autoSend: true });
              }}
            />
          ))}
        </View>
      </WhiteCard>

      <Text style={styles.blockTitle}>TALK TO A REAL ENGINEER</Text>
      <View style={styles.engineerRow}>
        <EngineerActionCard
          label="Call us"
          icon={<Phone size={26} color={colors.brand.electric} strokeWidth={2.2} />}
          onPress={() => void contactService.callSupport()}
        />
        <EngineerActionCard
          label="WhatsApp"
          icon={<MessageCircle size={26} color={colors.brand.electric} strokeWidth={2.2} />}
          onPress={() => void contactService.openWhatsApp()}
        />
        <EngineerActionCard
          label="Book a callback"
          icon={<Calendar size={26} color={colors.brand.electric} strokeWidth={2.2} />}
          onPress={() => router.push('/callbacks/book')}
        />
      </View>

      <Text style={styles.blockTitle}>YOUR CONVERSATIONS</Text>
      {history.length === 0 ? (
        <WhiteCard bordered borderVariant="soft" style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No conversations yet</Text>
          <Text style={styles.emptySub}>
            Ask Mr. Checker a question or book a callback with an engineer.
          </Text>
        </WhiteCard>
      ) : (
        history.map((item) =>
          item.type === 'callback' ? (
            <CallbackHistoryCard
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              onPress={() =>
                router.push({
                  pathname: '/callbacks/[id]',
                  params: { id: item.callbackId ?? item.id.replace(/^hist_/, '') },
                })
              }
            />
          ) : (
            <ConversationCard
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              onPress={() =>
                openChat({ conversationId: item.conversationId ?? item.id })
              }
            />
          ),
        )
      )}
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
  },
  logo: { marginBottom: spacing.sm },
  sectionLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 15,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.md,
    letterSpacing: 1,
  },
  heroCard: {
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  heroText: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  heroSub: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.secondary,
    marginTop: 3,
  },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.electric,
  },
  aiPillText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.white,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  blockTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    letterSpacing: 0.6,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  engineerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  emptyCard: { marginBottom: spacing.lg },
  emptyTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
    marginBottom: spacing.xs,
  },
  emptySub: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
  },
});
