// Trail details — the route. The page itself is src/components/trails/trail-page.tsx (so BORP's preview can
// show the same page before publishing); here it gets the live trail and the Start / Resume survey button.
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { BottomBar } from '@/components/layout';
import { TrailPage } from '@/components/trails/trail-page';
import { Button } from '@/components/ui';
import type { Trail } from '@/data/trails';
import { formatElapsed, useElapsed, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors } from '@/theme';

export default function TrailDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);

  if (!trail) {
    return (
      <View style={styles.missing}>
        <Text style={styles.secondary}>This trail isn’t in the list anymore.</Text>
        <Button label="Back to trails" size="large" onPress={() => router.replace('/trails')} style={styles.missingButton} />
      </View>
    );
  }

  return <TrailPage trail={trail} footer={<SurveyCta trail={trail} />} />;
}

/* ---------- Start / resume ---------- */

/** Start survey, or Resume survey when one is paused on this trail. First-timers see the primer first. */
function SurveyCta({ trail }: { trail: Trail }) {
  const { session, primerSeen } = useSurvey();
  const mine = session?.trailId === trail.id ? session : null;
  const elapsed = useElapsed(mine);
  const params = { id: trail.id };
  const start = () => router.push({ pathname: primerSeen ? '/survey/[id]' : '/survey/[id]/primer', params });
  const resume = () => router.push({ pathname: '/survey/[id]/session', params });
  // Just the button: no line of small print under it. The paused time stays with the screen reader.
  return (
    <BottomBar>
      <Button
        label={mine ? 'Resume survey' : 'Start survey'}
        size="large"
        accessibilityHint={mine ? `Paused at ${formatElapsed(elapsed)}, saved on this phone` : 'Works offline'}
        onPress={mine ? resume : start}
      />
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', gap: 16, padding: GUTTER },
  missingButton: { alignSelf: 'stretch' },
  secondary: { fontSize: 15, lineHeight: 20, color: colors.secondary },
});
