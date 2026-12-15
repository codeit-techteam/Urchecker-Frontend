import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { RequestCard } from '@/components/requests/RequestCard';
import { RequestsEmptyState } from '@/components/requests/RequestsEmptyState';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { useAuthStore, useRequestStore } from '@/store';
import { isActiveRequest } from '@/utils/requestUi';
import type { ServiceRequest } from '@/types';

function requestPlace(request: ServiceRequest): string {
  const area = request.area.trim();
  const city = request.city.trim();
  if (!area || area.toLowerCase() === city.toLowerCase()) return city;
  return `${area}, ${city}`;
}
import { colors, fontFamilies, radius, spacing } from '@/theme';

type TabKey = 'active' | 'completed';

export default function RequestsTabScreen() {
  const router = useRouter();
  const { city: cityFilter } = useLocalSearchParams<{ city?: string }>();
  const requests = useRequestStore((s) => s.requests);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [tab, setTab] = useState<TabKey>('active');

  const scopedRequests = useMemo(() => {
    let list = requests;
    // Signed-in accounts only see requests tied to their mobile number.
    if (isAuthenticated && user?.phone) {
      const phone = user.phone.replace(/\D/g, '').slice(-10);
      list = list.filter((r) => r.mobile.replace(/\D/g, '').slice(-10) === phone);
    }
    if (!cityFilter) return list;
    const needle = String(cityFilter).trim().toLowerCase();
    return list.filter((r) => r.city.trim().toLowerCase() === needle);
  }, [requests, cityFilter, isAuthenticated, user?.phone]);

  const firstName = (isAuthenticated && user?.name ? user.name : 'there').split(' ')[0];
  const quoteReady = scopedRequests.find((r) => r.status === 'quote_sent' && Boolean(r.quote));

  const { active, completed } = useMemo(() => {
    const sorted = [...scopedRequests].sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime(),
    );
    return {
      active: sorted.filter(isActiveRequest),
      completed: sorted.filter((r) => !isActiveRequest(r)),
    };
  }, [scopedRequests]);

  const list = tab === 'active' ? active : completed;

  if (!scopedRequests.length && !cityFilter) {
    return (
      <BlueScreen contentStyle={styles.content} edges={['top']}>
        <UrCheckerLogo style={styles.logo} />
        <RequestsEmptyState />
      </BlueScreen>
    );
  }

  if (!scopedRequests.length && cityFilter) {
    return (
      <BlueScreen contentStyle={styles.content} edges={['top']}>
        <UrCheckerLogo style={styles.logo} />
        <MrCheckerMessage
          message={`No requests for ${String(cityFilter)} yet.`}
          expression="greeting"
          characterSize={84}
          style={styles.mascot}
        />
        <PrimaryButton
          title="Show all requests"
          onPress={() => router.replace('/(tabs)/requests')}
        />
      </BlueScreen>
    );
  }

  const updatesCopy = quoteReady
    ? `Welcome back, ${firstName}! You've got one update.`
    : `Welcome back, ${firstName}! Here are your requests.`;

  return (
    <BlueScreen contentStyle={styles.content} edges={['top']}>
      <UrCheckerLogo style={styles.logo} />
      <MrCheckerMessage
        message={updatesCopy}
        expression="greeting"
        characterSize={84}
        style={styles.mascot}
      />

      {quoteReady ? (
        <WhiteCard bordered style={styles.quoteBanner}>
          <YellowHighlight text="New!" style={styles.newSticker} />
          <View style={styles.quoteRow}>
            <View style={styles.quoteCopy}>
              <Text style={styles.quoteTitle}>Mr. Checker&apos;s quote is ready</Text>
              <Text style={styles.quoteMeta}>
                {quoteReady.id} · {requestPlace(quoteReady)}
              </Text>
            </View>
            <PrimaryButton
              title="View quote"
              variant="blue"
              onPress={() => router.push(`/requests/${quoteReady.id}/quote`)}
              style={styles.quoteBtn}
            />
          </View>
        </WhiteCard>
      ) : null}

      <View style={styles.tabs}>
        <Pressable
          onPress={() => setTab('active')}
          style={[styles.tabBtn, tab === 'active' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>
            Active ({active.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('completed')}
          style={[styles.tabBtn, tab === 'completed' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'completed' && styles.tabTextActive]}>
            Completed ({completed.length})
          </Text>
        </Pressable>
      </View>

      {list.length === 0 ? (
        <Text style={styles.emptyTab}>No {tab} requests yet.</Text>
      ) : (
        list.map((request) => (
          <RequestCard
            key={request.id}
            request={request}
            onPress={() => router.push(`/requests/${request.id}`)}
          />
        ))
      )}
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: 100,
  },
  logo: {
    marginBottom: spacing.md,
  },
  mascot: {
    marginBottom: spacing.md,
  },
  quoteBanner: {
    marginBottom: spacing.lg,
    overflow: 'visible',
  },
  newSticker: {
    position: 'absolute',
    right: spacing.md,
    top: -10,
    transform: [{ rotate: '8deg' }],
    zIndex: 2,
  },
  quoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingRight: spacing['3xl'],
  },
  quoteCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  quoteTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.brand.navy,
  },
  quoteMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.secondary,
  },
  quoteBtn: {
    alignSelf: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.brand.electricDeep,
    borderRadius: radius.pill,
    padding: spacing.xs,
    marginBottom: spacing.md,
  },
  tabBtn: {
    flex: 1,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: colors.white,
  },
  tabText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.3,
  },
  tabTextActive: {
    color: colors.brand.electric,
  },
  emptyTab: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
