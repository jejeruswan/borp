// One of your surveys, opened from the profile — not in Figma yet. Read-only, in the order you'd ask:
//   1. Where is it with BORP?  the three steps, with BORP's note as a message on the step it came with,
//                              and your replies under it
//   2. What did I send?        the route with your pins on it, then the pins as a list that mirrors it
//   3. The trailhead and your note
// Trail name with `2.4 mi · 52 min · 7 pins` under it, like the wrap-up: no stat row, no tinted panel.
// The same body follows Send (src/app/survey/[id]/sent.tsx).
import { StyleSheet, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { surveyStyles } from '@/components/survey/parts';
import { SubmissionBody, submissionSummary } from '@/components/survey/submission-body';
import { Button } from '@/components/ui';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

export default function SubmissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sub = useSurvey().submissions.find(s => s.id === id);
  const trail = useTrails().getTrail(sub?.trailId ?? '');

  if (!sub || !trail) {
    return (
      <SubScreen title="Survey not found">
        <Text style={surveyStyles.meta}>It may have been removed from this phone.</Text>
      </SubScreen>
    );
  }

  return (
    <SubScreen
      title={trail.name}
      subtitle={submissionSummary(sub)}
      cta={<Button label="View trail" variant="soft" size="large" onPress={() => router.push({ pathname: '/trail/[id]', params: { id: trail.id } })} style={styles.cta} />}>
      <SubmissionBody sub={sub} trail={trail} />
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  // The grey of the other secondary buttons (the soft variant is the welcome screen's, on navy)
  cta: { backgroundColor: colors.fill },
});
