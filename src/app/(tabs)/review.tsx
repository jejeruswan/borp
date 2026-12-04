// Review — BORP's tab, only for people with admin access (Bonnie, and whoever she adds). Not in Figma yet;
// built as the same system as the profile: a few sections, each a short preview under a heading that opens
// its whole page (like Surveys and Saved on the profile), so nothing is listed twice.
//   - Surveys: up to three. What's waiting on BORP comes first (a trail surveyed twice is one row that opens
//     the merge, then submitted ones oldest first, then "New reply"), and the most recent fill the rest.
//     Each row leads with where it stands. The heading opens every survey, searchable.
//   - Trails: up to three trails people added, waiting to be confirmed. The heading opens every trail.
//   - Volunteers: up to three people asking to volunteer. The heading opens everyone.
//   - Admin access: a row, as in Settings (17 regular, words only).
// A heading with nothing waiting under it is still the way in to its page.
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Group, Row } from '@/components/account/parts';
import { AdminRow, PersonRow, SurveyQueueRow, Thumb, awaitsBorp, useNames, useQueue } from '@/components/admin/parts';
import { TitleBar } from '@/components/layout';
import { Section } from '@/components/list';
import { formatWhen } from '@/components/survey/summary';
import { tabBarClearance } from '@/components/trails/parts';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { useBorp } from '@/state/borp';
import { type Submission, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, layout, type } from '@/theme';

/** How many rows each section previews before "the rest is on its page". */
const SHOWN = 3;

type Preview = { merge: { trailId: string; subs: Submission[] } } | { sub: Submission };

export default function ReviewTab() {
  const insets = useSafeAreaInsets();
  const { isAdmin } = useBorp();
  const { getTrail } = useTrails();
  const { allSubmissions } = useSurvey();
  const { short } = useNames();
  const q = useQueue();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });

  // Needs BORP first, then the most recent of the rest, three in all
  const needsBorp: Preview[] = [...q.twice.map(merge => ({ merge })), ...q.toReview.map(sub => ({ sub })), ...q.sentBack.filter(awaitsBorp).map(sub => ({ sub }))];
  const taken = new Set([...q.twice.flatMap(t => t.subs), ...q.toReview, ...q.sentBack.filter(awaitsBorp)].map(s => s.id));
  const recent: Preview[] = allSubmissions
    .filter(s => s.status !== 'waiting' && !s.mergedInto && !taken.has(s.id))
    .sort((a, b) => b.sentAt - a.sentAt)
    .map(sub => ({ sub }));
  const surveys = [...needsBorp, ...recent].slice(0, SHOWN);

  if (!isAdmin) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={type.emptyTitle}>Only BORP can see this</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + layout.barHeight, paddingBottom: tabBarClearance(insets.bottom) + 8 }]}>
        <Text style={[type.title, styles.title]} accessibilityRole="header">
          Review
        </Text>

        <Section title="Surveys" variant="heading" gap={0} onPress={() => router.push('/admin/surveys')} accessibilityHint="See every survey, and search them">
          {surveys.map((p, i) => {
            if ('sub' in p) return <SurveyQueueRow key={p.sub.id} sub={p.sub} divider={i > 0} status />;
            const { trailId, subs } = p.merge;
            const trail = getTrail(trailId);
            if (!trail) return null;
            const who = subs.map(s => short(s.by));
            return (
              <AdminRow
                key={trailId}
                picture={
                  <Thumb>
                    <TrailSnapshot trail={trail} variant="thumb" />
                  </Thumb>
                }
                title={trail.name}
                detail={`${who.join(' · ')} · ${subs.length} surveys`}
                onPress={() => router.push({ pathname: '/admin/merge/[trail]', params: { trail: trailId } })}
                accessibilityLabel={`${trail.name}, ${subs.length} surveys, by ${who.join(' and ')}. Combine them`}
                divider={i > 0}
              />
            );
          })}
        </Section>

        <Section title="Trails" variant="heading" gap={0} onPress={() => router.push('/admin/trails')} accessibilityHint="See every trail">
          {q.newTrails.slice(0, SHOWN).map((t, i) => (
            <AdminRow
              key={t.id}
              picture={
                <Thumb>
                  <TrailSnapshot trail={t} variant="thumb" />
                </Thumb>
              }
              title={t.name}
              detail={['New', t.addedBy && `Added by ${short(t.addedBy)}`, t.addedAt && formatWhen(t.addedAt)].filter(Boolean).join(' · ')}
              onPress={() => router.push({ pathname: '/admin/trail/[id]', params: { id: t.id } })}
              divider={i > 0}
            />
          ))}
        </Section>

        <Section title="Volunteers" variant="heading" gap={0} onPress={() => router.push('/admin/volunteers')} accessibilityHint="See every volunteer">
          {q.requests.slice(0, SHOWN).map((p, i) => (
            <PersonRow
              key={p.email}
              person={p}
              detail={p.request?.note ? `Wants to volunteer · “${p.request.note}”` : `Wants to volunteer · ${formatWhen(p.request!.at)}`}
              onPress={() => router.push({ pathname: '/admin/volunteer/[id]', params: { id: p.email } })}
              divider={i > 0}
            />
          ))}
        </Section>

        <Group>
          <Row label="Admin access" onPress={() => router.push('/admin/access')} />
        </Group>
      </Animated.ScrollView>

      <TitleBar title="Review" y={y} from={20} to={52} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  center: { alignItems: 'center', justifyContent: 'center' },
  // The profile's rhythm: about 40 of white between sections
  content: { paddingHorizontal: GUTTER, gap: 32 },
  title: { marginBottom: -16 },
});
