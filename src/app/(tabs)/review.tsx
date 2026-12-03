// Review — BORP's tab, only for people with admin access (Bonnie, and whoever she adds). Not in Figma yet;
// built as the same system as the profile. What's waiting on BORP is one list at a time, picked from a row of
// pills under the title (each with how many are waiting, since the rows themselves are out of sight):
//   - Submitted: surveys to review, oldest first; the same trail surveyed twice is one row that opens the merge
//   - New trails: trails people added; confirm, fix the name, or fold into a trail that's already listed
//   - Sent back: waiting on the surveyor; "New reply" in navy once they've answered
//   - Volunteer requests: people asking to volunteer with BORP; open one to see how to reach them and decide
// A pill with nothing in it isn't shown; nothing anywhere → "All caught up". Under the list, the lists BORP
// manages: every survey (searchable, published ones too), trails, volunteers, and who has admin access, as
// Settings' rows (17 regular, words only). The pills stay up top rather than moving behind Surveys: they're
// the to-do list, and half of them aren't surveys (new trails, volunteer requests).
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Group, Row } from '@/components/account/parts';
import { AdminRow, PersonRow, SurveyQueueRow, Thumb, useNames, useQueue } from '@/components/admin/parts';
import { TitleBar } from '@/components/layout';
import { formatWhen } from '@/components/survey/summary';
import { tabBarClearance } from '@/components/trails/parts';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { useBorp } from '@/state/borp';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, layout, overlay, type } from '@/theme';

type List = 'submitted' | 'newTrails' | 'sentBack' | 'requests';
const LISTS: { key: List; label: string }[] = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'newTrails', label: 'New trails' },
  { key: 'sentBack', label: 'Sent back' },
  { key: 'requests', label: 'Volunteer requests' },
];

export default function ReviewTab() {
  const insets = useSafeAreaInsets();
  const { isAdmin } = useBorp();
  const { getTrail } = useTrails();
  const { short } = useNames();
  const q = useQueue();
  const [picked, setPicked] = useState<List>();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });

  const counts: Record<List, number> = {
    submitted: q.twice.length + q.toReview.length,
    newTrails: q.newTrails.length,
    sentBack: q.sentBack.length,
    requests: q.requests.length,
  };
  const shown = LISTS.filter(l => counts[l.key] > 0);
  // What they picked, unless it's since emptied: then the first list with something in it
  const list = picked && counts[picked] ? picked : shown[0]?.key;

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

        {list ? (
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pills} contentContainerStyle={styles.pillsContent} accessibilityRole="tablist">
              {shown.map(l => {
                const on = l.key === list;
                return (
                  <Pressable
                    key={l.key}
                    onPress={() => setPicked(l.key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${l.label}, ${counts[l.key]}`}
                    style={({ pressed }) => [styles.pill, pressed && styles.pillPressed, on && styles.pillOn]}>
                    <Text style={[styles.pillText, on && styles.pillTextOn]}>
                      {l.label} <Text style={on ? styles.countOn : styles.count}>{counts[l.key]}</Text>
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View>
              {list === 'submitted' ? (
                <>
                  {/* The same trail surveyed twice is one row: combine them first, then review the one */}
                  {q.twice.map(({ trailId, subs }, i) => {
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
                  {q.toReview.map((s, i) => (
                    <SurveyQueueRow key={s.id} sub={s} divider={i > 0 || q.twice.length > 0} />
                  ))}
                </>
              ) : null}

              {list === 'newTrails'
                ? q.newTrails.map((t, i) => (
                    <AdminRow
                      key={t.id}
                      picture={
                        <Thumb>
                          <TrailSnapshot trail={t} variant="thumb" />
                        </Thumb>
                      }
                      title={t.name}
                      detail={[t.addedBy && `Added by ${short(t.addedBy)}`, t.addedAt && formatWhen(t.addedAt)].filter(Boolean).join(' · ')}
                      onPress={() => router.push({ pathname: '/admin/trail/[id]', params: { id: t.id } })}
                      divider={i > 0}
                    />
                  ))
                : null}

              {list === 'sentBack' ? q.sentBack.map((s, i) => <SurveyQueueRow key={s.id} sub={s} divider={i > 0} />) : null}

              {list === 'requests'
                ? q.requests.map((p, i) => (
                    <PersonRow
                      key={p.email}
                      person={p}
                      detail={p.request?.note ? `“${p.request.note}”` : `Asked ${formatWhen(p.request!.at)}`}
                      onPress={() => router.push({ pathname: '/admin/volunteer/[id]', params: { id: p.email } })}
                      divider={i > 0}
                    />
                  ))
                : null}
            </View>
          </View>
        ) : (
          <Text style={styles.clear}>All caught up</Text>
        )}

        {/* What BORP looks after, a page each: Settings' rows */}
        <Group>
          <Row label="Surveys" onPress={() => router.push('/admin/surveys')} />
          <Row label="Trails" onPress={() => router.push('/admin/trails')} />
          <Row label="Volunteers" onPress={() => router.push('/admin/volunteers')} />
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
  content: { paddingHorizontal: GUTTER, gap: 24 },
  title: { marginBottom: -8 },
  // Full-bleed so the row scrolls to the screen edge, while the first pill lines up with the title
  pills: { marginHorizontal: -GUTTER, marginBottom: 4 },
  pillsContent: { paddingHorizontal: GUTTER, gap: 8 },
  // The chips' look: grey fill, black once chosen
  pill: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.fill },
  pillPressed: { backgroundColor: colors.pressed },
  pillOn: { backgroundColor: colors.ink },
  pillText: { fontSize: 15, fontWeight: '500', color: colors.ink },
  pillTextOn: { fontWeight: '600', color: colors.white },
  count: { fontWeight: '400', color: colors.tertiary, fontVariant: ['tabular-nums'] },
  countOn: { fontWeight: '400', color: overlay.textOnDark, fontVariant: ['tabular-nums'] },
  clear: { ...type.rowDetail },
});
