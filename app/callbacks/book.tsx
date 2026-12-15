import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { EngineerTopicSelector } from '@/components/engineer/EngineerTopicSelector';
import { CallbackQuestionInput } from '@/components/engineer/CallbackQuestionInput';
import { CallbackTimeSelector } from '@/components/engineer/CallbackTimeSelector';
import { CallbackConfirmation } from '@/components/engineer/CallbackConfirmation';
import { useAuthStore, useCallbackStore, useConversationStore } from '@/store';
import { formatPhoneDisplay } from '@/utils/format';
import { colors, fontFamilies, shadows, spacing } from '@/theme';

export default function CallbackBookScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    question?: string;
    conversationId?: string;
  }>();

  const user = useAuthStore((s) => s.user);
  const topic = useCallbackStore((s) => s.topic);
  const question = useCallbackStore((s) => s.question);
  const selectedSlotId = useCallbackStore((s) => s.selectedSlotId);
  const attachments = useCallbackStore((s) => s.attachments);
  const contactNumber = useCallbackStore((s) => s.contactNumber);
  const availableSlots = useCallbackStore((s) => s.availableSlots);
  const isLoadingSlots = useCallbackStore((s) => s.isLoadingSlots);
  const isBooking = useCallbackStore((s) => s.isBooking);
  const bookError = useCallbackStore((s) => s.bookError);
  const lastBookedId = useCallbackStore((s) => s.lastBookedId);
  const callbacks = useCallbackStore((s) => s.callbacks);

  const setTopic = useCallbackStore((s) => s.setTopic);
  const setQuestion = useCallbackStore((s) => s.setQuestion);
  const setSlot = useCallbackStore((s) => s.setSlot);
  const setContactNumber = useCallbackStore((s) => s.setContactNumber);
  const addAttachment = useCallbackStore((s) => s.addAttachment);
  const removeAttachment = useCallbackStore((s) => s.removeAttachment);
  const hydrateFromChat = useCallbackStore((s) => s.hydrateFromChat);
  const loadSlots = useCallbackStore((s) => s.loadSlots);
  const bookCallback = useCallbackStore((s) => s.bookCallback);
  const clearBookError = useCallbackStore((s) => s.clearBookError);
  const resetForm = useCallbackStore((s) => s.resetForm);

  const [showSuccess, setShowSuccess] = useState(false);

  const booked = callbacks.find((c) => c.id === lastBookedId);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  useEffect(() => {
    const phone = user?.phone ?? '';
    if (phone && !contactNumber) {
      setContactNumber(phone);
    } else if (!phone && !contactNumber) {
      // No authenticated profile yet — leave empty so booking validation fails clearly
      // rather than inventing a customer number.
    }
  }, [user?.phone, contactNumber, setContactNumber]);

  useEffect(() => {
    if (params.question || params.conversationId) {
      const conv = params.conversationId
        ? useConversationStore
            .getState()
            .conversations.find((c) => c.id === params.conversationId)
        : null;
      const lastUser = conv
        ? [...conv.messages].reverse().find((m) => {
            const role = String(m.role);
            return role === 'USER' || role === 'user';
          })
        : null;
      hydrateFromChat({
        question: params.question || lastUser?.content || lastUser?.text,
        attachments: lastUser?.attachments,
        conversationId: params.conversationId,
        topicHint: params.question || lastUser?.content || lastUser?.text,
      });
    }
  }, [params.question, params.conversationId, hydrateFromChat]);

  useEffect(() => {
    if (bookError) {
      Alert.alert('Check the form', bookError, [
        { text: 'OK', onPress: clearBookError },
      ]);
    }
  }, [bookError, clearBookError]);

  const onBook = async () => {
    const result = await bookCallback(user?.id);
    if (result) {
      setShowSuccess(true);
    }
  };

  if (showSuccess && booked) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <BlueStackHeader title="Talk to an engineer" fallbackHref="/(tabs)/ask" />
          <CallbackConfirmation
            booking={booked}
            onBackToAsk={() => {
              resetForm();
              setShowSuccess(false);
              router.replace('/(tabs)/ask');
            }}
            onViewCallback={() => {
              setShowSuccess(false);
              router.replace({
                pathname: '/callbacks/[id]',
                params: { id: booked.id },
              });
            }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const phoneDisplay = formatPhoneDisplay(
    contactNumber || user?.phone || '',
    user?.countryCode ?? '+91',
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <BlueStackHeader title="Talk to an engineer" fallbackHref="/(tabs)/ask" />
        <View style={styles.intro}>
          <MrCheckerCharacter expression="greeting" size={88} framed />
          <SpeechBubble
            text="My engineers call back within 24 hours. Tell me what it's about."
            tail="left"
            style={styles.bubble}
          />
        </View>

        <WhiteCard style={styles.card} bordered>
          <Text style={styles.label}>Topic</Text>
          <EngineerTopicSelector value={topic} onChange={setTopic} />
        </WhiteCard>

        <WhiteCard style={styles.card} bordered>
          <Text style={styles.label}>Your question</Text>
          <CallbackQuestionInput
            value={question}
            onChange={setQuestion}
            attachments={attachments}
            onAddAttachment={addAttachment}
            onRemoveAttachment={removeAttachment}
          />
        </WhiteCard>

        <WhiteCard style={styles.card} bordered>
          <Text style={styles.label}>When should we call?</Text>
          <CallbackTimeSelector
            slots={availableSlots}
            selectedId={selectedSlotId}
            onSelect={setSlot}
            contactDisplay={phoneDisplay}
            loading={isLoadingSlots}
          />
        </WhiteCard>

        <PrimaryButton
          title="Book my callback →"
          onPress={() => void onBook()}
          loading={isBooking}
          style={styles.cta}
        />
        <Text style={styles.footnote}>
          Availability is confirmed when booking succeeds. The 24-hour message is guidance,
          not a guaranteed appointment until confirmed.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  bubble: { flex: 1, marginBottom: spacing.lg },
  card: {
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.navy,
    marginBottom: spacing.md,
    letterSpacing: 0.6,
  },
  cta: { marginTop: spacing.md },
  footnote: {
    marginTop: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
});
