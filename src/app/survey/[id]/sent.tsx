// Survey sent — not in Figma yet. Replaces Review and send. The survey is saved on the phone first and
// sends by itself once there's signal (faked: a few seconds), then shows what happens next.
// No going back into the finished session: Done returns to the trail, or jump to it in the profile.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';

import { Frost } from '@/components/glass';
import { RollingLoader } from '@/components/logo/rolling-loader';
import { GUTTER, Section } from '@/components/survey/parts';
import { NextSteps, Stats } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { Button } from '@/components/ui';
import { useAccount } from '@/state/account';
import { formatElapsed, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors, spring } from '@/theme';

export default function SentScreen() {
  const { id, sub: subId } = useLocalSearchParams<{ id: string; sub: string }>();
  const trail = useTrails().getTrail(id);
  const sub = useSurvey().submissions.find(s => s.id === subId);
  const { user } = useAccount();
  const insets = useSafeAreaInsets();
  const waiting = sub?.status === 'waiting';

  // Back gesture / Android back = Done
  const [leaving, setLeaving] = useState(false);
  const allowLeave = usePreventRemove(!leaving, () => done());
  function leave(go: () => void) {
    setLeaving(true);
    allowLeave();
    go();
  }
  function done() {
    leave(() => router.dismissTo({ pathname: '/trail/[id]', params: { id } }));
  }
  function openInProfile() {
    leave(() => {
      router.dismissTo('/trails');
      router.replace('/account');
      router.push({ pathname: '/account/survey/[id]', params: { id: subId } });
    });
  }

  useEffect(() => {
    if (!waiting && sub) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [waiting, sub]);

  if (!trail || !sub) return null;
  const first = user.name.split(' ')[0];

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 56, paddingBottom: 170 + insets.bottom }]} showsVerticalScrollIndicator={false}>
        <View style={styles.hero} accessibilityLiveRegion="polite">
          <View style={styles.mark}>
            {waiting ? (
              <Animated.View key="wait" entering={FadeIn.duration(200)}>
                <RollingLoader size={64} color={colors.navy} />
              </Animated.View>
            ) : (
              <Animated.View key="sent" entering={ZoomIn.springify(spring.pop.duration).dampingRatio(spring.pop.dampingRatio)} style={styles.check}>
                <Icon name="check" size={40} color={colors.white} strokeWidth={2.6} />
              </Animated.View>
            )}
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {waiting ? 'Saved on your phone' : `Thanks, ${first}!`}
          </Text>
          <Text style={styles.subtitle}>{waiting ? trail.name : `Your survey of ${trail.name} is with BORP.`}</Text>
        </View>

        <Animated.View entering={FadeInDown.delay(150).duration(300)}>
          <Stats
            items={[
              { value: sub.miles.toFixed(1), unit: 'mi', label: 'Walked' },
              { value: formatElapsed(sub.elapsed), label: 'On the trail' },
              { value: String(sub.pins.length), label: sub.pins.length === 1 ? 'Pin' : 'Pins' },
            ]}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).duration(300)}>
          <Section title="What happens next">
            <NextSteps status={sub.status} sentAt={sub.sentAt} reviewedAt={sub.review?.at} />
          </Section>
        </Animated.View>
      </ScrollView>

      <Frost style={[styles.cta, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button label="Done" onPress={done} style={styles.ctaButton} />
        <Pressable onPress={openInProfile} hitSlop={8} accessibilityRole="button" style={styles.link}>
          <Text style={styles.linkText}>See it in your profile</Text>
        </Pressable>
      </Frost>
    </View>
  );
}

const MARK = 88;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingHorizontal: GUTTER, gap: 32 },
  hero: { alignItems: 'center', gap: 10 },
  mark: { width: MARK, height: MARK, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  // Navy, not green: the shape says "done", the one accent says it's ours
  check: { width: MARK, height: MARK, borderRadius: MARK / 2, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '600', letterSpacing: -0.4, color: colors.ink, textAlign: 'center' },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.secondary, textAlign: 'center', maxWidth: 320 },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: GUTTER, gap: 4, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  ctaButton: { height: 56, borderRadius: 28 },
  link: { alignSelf: 'center', height: 44, justifyContent: 'center', paddingHorizontal: 16 },
  linkText: { fontSize: 15, fontWeight: '500', color: colors.navy },
});
