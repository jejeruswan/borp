// Review — BORP's tab, only for people with admin access (Bonnie, and whoever she adds). Not in Figma yet;
// built as the same system as the profile. What's waiting on BORP comes first, oldest first so nobody
// waits longest:
//   - Surveys to review: open one to fix it up, message the surveyor, preview and publish
//   - Same trail, two surveys: merge them before reviewing
//   - New trails people added: confirm, fix the name, or fold into a trail that's already listed
//   - Want to volunteer: people asking to volunteer with BORP, approved right from the row
//   - Sent back: waiting on the surveyor; "New reply" in navy once they've answered
// Then the lists BORP manages: trails, volunteers, and who has admin access, as Settings' rows: words only
// (a glyph on each said nothing the word didn't), 17 regular so they don't read as three more names.
// Nothing waiting → one line, not empty sections. The profile's rhythm: about 40 of white between one
// section's last row and the next title, hairlines starting under the names.
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { Group, ProfileAvatar, Row } from '@/components/account/parts';
import { AdminRow, SurveyQueueRow, Thumb, useNames, useQueue } from '@/components/admin/parts';
import { TitleBar } from '@/components/layout';
import { Section } from '@/components/list';
import { formatWhen } from '@/components/survey/summary';
import { tabBarClearance } from '@/components/trails/parts';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { PillButton } from '@/components/ui';
import { useBorp } from '@/state/borp';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, layout, type } from '@/theme';

export default function ReviewTab() {
  const insets = useSafeAreaInsets();
  const { isAdmin, setAffiliation } = useBorp();
  const { getTrail } = useTrails();
  const { short } = useNames();
  const q = useQueue();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });
  const clear = !q.toReview.length && !q.twice.length && !q.newTrails.length && !q.requests.length && !q.sentBack.length;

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

        {clear ? <Text style={styles.clear}>All caught up</Text> : null}

        {q.toReview.length ? (
          <Section title="Surveys" variant="heading" gap={0}>
            {q.toReview.map((s, i) => (
              <SurveyQueueRow key={s.id} sub={s} divider={i > 0} />
            ))}
          </Section>
        ) : null}

        {q.twice.length ? (
          <Section title="Same trail, two surveys" variant="heading" gap={0}>
            {q.twice.map(({ trailId, subs }, i) => {
              const trail = getTrail(trailId);
              if (!trail) return null;
              return (
                <AdminRow
                  key={trailId}
                  picture={
                    <Thumb>
                      <TrailSnapshot trail={trail} variant="thumb" />
                    </Thumb>
                  }
                  title={trail.name}
                  detail={subs.map(s => short(s.by)).join(' · ')}
                  onPress={() => router.push({ pathname: '/admin/merge/[trail]', params: { trail: trailId } })}
                  accessibilityLabel={`${trail.name}, surveyed by ${subs.map(s => short(s.by)).join(' and ')}. Merge them`}
                  divider={i > 0}
                />
              );
            })}
          </Section>
        ) : null}

        {q.newTrails.length ? (
          <Section title="New trails" variant="heading" gap={0}>
            {q.newTrails.map((t, i) => (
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
            ))}
          </Section>
        ) : null}

        {q.requests.length ? (
          <Section title="Want to volunteer" variant="heading" gap={0}>
            {q.requests.map((p, i) => (
              <AdminRow
                actions={[{ name: 'approve', label: 'Approve', onPress: () => setAffiliation(p.email, 'borp') }]}
                key={p.email}
                picture={<ProfileAvatar user={p} size={56} />}
                title={p.name}
                detail={p.request?.note ? `“${p.request.note}”` : `Asked ${formatWhen(p.request!.at)}`}
                onPress={() => router.push({ pathname: '/admin/volunteer/[id]', params: { id: p.email } })}
                divider={i > 0}
                end={
                  <PillButton
                    label="Approve"
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      setAffiliation(p.email, 'borp');
                    }}
                    accessibilityLabel={`Approve ${p.name} as a BORP volunteer`}
                    style={styles.approve}
                  />
                }
              />
            ))}
          </Section>
        ) : null}

        {q.sentBack.length ? (
          <Section title="Sent back" variant="heading" gap={0}>
            {q.sentBack.map((s, i) => (
              <SurveyQueueRow key={s.id} sub={s} divider={i > 0} />
            ))}
          </Section>
        ) : null}

        {/* What BORP looks after, a page each: Settings' rows */}
        <Group>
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
  // 16 between sections: with the rows' 14 padding and the 44pt titles' slack, about 40 of white between one
  // section's last row and the next title, as on the profile (36 here read as ~64)
  content: { paddingHorizontal: GUTTER, gap: 16 },
  title: { marginBottom: 8 },
  clear: { ...type.rowDetail, marginTop: -4 },
  approve: { height: 36, paddingHorizontal: 14, borderRadius: 18 },
});
