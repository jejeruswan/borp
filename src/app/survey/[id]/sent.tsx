// Survey sent — not in Figma yet. Replaces the wrap-up once you tap Send. In testing, people wanted to see
// what they'd sent right away, and a thank-you page with the review one tap further confused them, so this
// is the review itself with a short thanks on top, then the same survey you'd find in your profile later. No
// stat row. The thanks has no check of its own: the "Sent to BORP" step under it already wears one, and two
// checks 40pt apart said "sent" twice. Only while it's still on the phone waiting for signal does a rolling
// wheel lead the line, the one thing still moving.
// No going back into the finished session: Done returns to the trail.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';

import { BottomBar, TitleBar } from '@/components/layout';
import { RollingLoader } from '@/components/logo/rolling-loader';
import { SubmissionBody, submissionSummary } from '@/components/survey/submission-body';
import { Button } from '@/components/ui';
import { useAccount } from '@/state/account';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, layout, type } from '@/theme';

export default function SentScreen() {
  const { id, sub: subId } = useLocalSearchParams<{ id: string; sub: string }>();
  const trail = useTrails().getTrail(id);
  const sub = useSurvey().submissions.find(s => s.id === subId);
  const { user } = useAccount();
  const insets = useSafeAreaInsets();
  const waiting = sub?.status === 'waiting';
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });

  // Back gesture / Android back = Done
  const [leaving, setLeaving] = useState(false);
  const allowLeave = usePreventRemove(!leaving, () => done());
  function done() {
    setLeaving(true);
    allowLeave();
    router.dismissTo({ pathname: '/trail/[id]', params: { id } });
  }

  useEffect(() => {
    if (!waiting && sub) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [waiting, sub]);

  if (!trail || !sub) return null;
  const first = user.name.split(' ')[0];

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + layout.barHeight + 8, paddingBottom: 120 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.heading}>
          {/* The thanks: one line, then straight into what you sent (the first step's check says it went) */}
          <View style={styles.thanks} accessibilityLiveRegion="polite">
            {waiting ? (
              <Animated.View key="wait" entering={FadeIn.duration(200)}>
                <RollingLoader size={28} color={colors.ink} />
              </Animated.View>
            ) : null}
            <Animated.Text key={waiting ? 'wait' : 'sent'} entering={FadeIn.duration(200)} style={styles.thanksText}>
              {waiting ? 'Saved on your phone' : `Thanks, ${first}!`}
            </Animated.Text>
          </View>
          <Text style={type.title} accessibilityRole="header">
            {trail.name}
          </Text>
          <Text style={styles.subtitle}>{submissionSummary(sub)}</Text>
        </View>

        <SubmissionBody sub={sub} trail={trail} />
      </Animated.ScrollView>

      <TitleBar title={trail.name} y={y} from={40} to={80} />

      <BottomBar>
        <Button label="Done" size="large" onPress={done} />
      </BottomBar>
    </View>
  );
}

const CHECK = 28;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingHorizontal: GUTTER, gap: 36 },
  heading: { gap: 6 },
  thanks: { flexDirection: 'row', alignItems: 'center', gap: 10, height: CHECK, marginBottom: 10 },
  thanksText: { fontSize: 17, fontWeight: '600', color: colors.ink },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.secondary },
});
