// Preview before publishing — BORP's side, not in Figma yet. The trail page exactly as it'll read once this
// survey is published (BORP's copy: fixed labels and answers, "Up to date" with this month), plus the
// photos that go out with it, blurred as BORP left them. A glass "Preview" label at the top keeps it from
// passing for the live page. Publish updates the trail, tells the surveyor (a note on their survey) and
// clears the trail's priority and assignment: it's done. Back goes back to fixing.
import { ScrollView, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { BlurredPhoto } from '@/components/admin/blurred-photo';
import { useNames } from '@/components/admin/parts';
import { Glass } from '@/components/glass';
import { BottomBar } from '@/components/layout';
import { Section } from '@/components/list';
import { TrailPage } from '@/components/trails/trail-page';
import { Button } from '@/components/ui';
import { publishedTrail } from '@/data/review';
import { fixedOf, photoKey, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors } from '@/theme';

export default function PreviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allSubmissions, decide } = useSurvey();
  const { getTrail, updateTrail } = useTrails();
  const { first } = useNames();
  const sub = allSubmissions.find(s => s.id === id);
  const trail = getTrail(sub?.trailId ?? '');
  if (!sub || !trail) return null;

  const fix = fixedOf(sub);
  const next = publishedTrail(trail, fix, sub.recheck);
  const photos = fix.pins.flatMap(p => p.photos.map((photo, i) => ({ key: photoKey(p.id, i), photo }))).filter(ph => !fix.hidden.includes(ph.key));

  const publish = () => {
    const { conditions, trailhead, status, last, age, isNew, surface } = next;
    updateTrail(trail.id, { conditions, trailhead, status, last, age, isNew, surface, priority: false, assignee: undefined });
    decide(sub.id, 'published', `Published on Access California. Thank you, ${first(sub.by)}!`);
    // Anyone whose survey was merged into this one is published with it
    for (const other of allSubmissions.filter(s => s.mergedInto === sub.id)) {
      decide(other.id, 'published', `Published on Access California, together with another survey of this trail. Thank you, ${first(other.by)}!`);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <TrailPage
      trail={next}
      saveable={false}
      top={
        <Glass radius={22} style={styles.label}>
          <Text style={styles.labelText}>Preview</Text>
        </Glass>
      }
      footer={
        <BottomBar>
          <Button label="Publish" size="large" onPress={publish} accessibilityHint="Updates the trail on Access California" />
        </BottomBar>
      }>
      {photos.length ? (
        <Section title="Photos" gap={16}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.photos}>
            {photos.map(ph => (
              <BlurredPhoto key={ph.key} photo={ph.photo} blurs={fix.blurs[ph.key]} width={200} />
            ))}
          </ScrollView>
        </Section>
      ) : null}
    </TrailPage>
  );
}

const styles = StyleSheet.create({
  label: { height: 44, paddingHorizontal: 18, justifyContent: 'center' },
  labelText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  bleed: { marginHorizontal: -GUTTER },
  photos: { paddingHorizontal: GUTTER, gap: 12 },
});
