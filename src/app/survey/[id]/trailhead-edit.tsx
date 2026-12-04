// Trailhead answers, opened from the session sheet — not in Figma yet. You answered parking, restroom, sign
// and water before setting off, then found a fountain a mile in: this opens the same four checks over the
// map, so you change one without backing out of the survey. The clock keeps running (you're still on the
// trail; tap the clock to pause if you stop). Each answer saves as you tap it; Done or a swipe down closes
// it. Every check stays answered: tapping the chosen answer again doesn't clear it here.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { BottomBar } from '@/components/layout';
import { TrailheadCheck } from '@/components/survey/trailhead-check';
import { Button } from '@/components/ui';
import { TRAILHEAD_QUESTIONS } from '@/data/survey';
import { NO_EVIDENCE, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, type } from '@/theme';

export default function TrailheadEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);
  const { session, editTrailhead, updateSessionMedia } = useSurvey();
  const insets = useSafeAreaInsets();
  if (!trail || !session) return null;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={type.title} accessibilityRole="header">
          At the trailhead
        </Text>
        <View>
          {TRAILHEAD_QUESTIONS.map((q, i) => (
            <TrailheadCheck
              key={q.key}
              q={q}
              trail={trail}
              first={i === 0}
              value={session.trailhead[q.key]}
              onChange={v => v && editTrailhead(q.key, v)}
              media={session.trailheadMedia[q.key] ?? NO_EVIDENCE}
              onMedia={update => updateSessionMedia(q.key, update)}
            />
          ))}
        </View>
      </ScrollView>
      <BottomBar>
        <Button label="Done" size="large" onPress={() => router.back()} accessibilityHint="Keeps these answers" />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingTop: 32, paddingHorizontal: GUTTER, gap: 32 },
});
