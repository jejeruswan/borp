// Profile tab — not in Figma yet (the Figma Profile page is empty); built as the same system as the trail
// page, so the two feel like one app:
//   - Your map: every trail you've surveyed, as its photo on one Bay Area map (Apple Photos' Places).
//     It's the "how much have I done" picture, so there's no stat row; one line under your name says it.
//   - You: photo overlapping the map, name, since when and how far. Tap to edit. Gear for settings.
//   - How you go on trails: the chair (walker, bike, on foot…) you're using now, with its icon, and its limits; tap to pick
//     another or add one. First, because every trail page compares with it. The rest live a page deeper.
//   - Trails BORP asked you to survey (only when there are some): high priority first, in navy, since it's
//     BORP asking something of you. Tap one for the trail page, where Start survey is.
//   - Surveys: what needs you first (a paused survey, one BORP sent back with their note), then by date.
//     The first three; once there are more, the caption opens them all.
//   - Saved: photo cards you swipe through, with the heart to unsave, like Airbnb's wishlists. The caption
//     opens them all as a gallery.
// No boxes except the map and the photos; groups are space and hairlines (inset to the text, like the trail
// page's list), about 40 of white between sections. Navy only where BORP needs you.
// One text system: section titles 20 semibold black (big enough to hit with a thumb where they're links),
// names 17 semibold black, everything under them 15 regular grey. No status glyphs: the word says it.
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { ProfileAvatar } from '@/components/account/parts';
import { SavedCard } from '@/components/account/saved-card';
import { type MapSurvey, SurveyMap } from '@/components/account/survey-map';
import { InProgress, SurveyRow, TEXT_INDENT, openSurvey, sortSurveys } from '@/components/account/survey-rows';
import { TitleBar, barButtonTop } from '@/components/layout';
import { Chevron, EmptyState, ListRow, Section } from '@/components/list';
import { SUBMISSION_LABEL, submissionNeedsYou } from '@/components/survey/summary';
import { AID_ICON, Icon } from '@/components/trails/icons';
import { RoundButton, tabBarClearance } from '@/components/trails/parts';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { STATUS_LABEL } from '@/data/trails';
import { aidName, howYouGoHref, limitsLine, useAccount } from '@/state/account';
import { useBorp } from '@/state/borp';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, trailColors, type } from '@/theme';

const MAP_HEIGHT = 180;
const AVATAR = 88;
const RING = 4;
const CARD = 168;
const SURVEYS_SHOWN = 3;

export default function ProfileTab() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { user, saved } = useAccount();
  const { submissions, session } = useSurvey();
  const { getTrail, trails } = useTrails();
  const { me } = useBorp();
  const assigned = trails.filter(t => t.assignee === user.email).sort((a, b) => Number(!!b.priority) - Number(!!a.priority));

  const heroH = insets.top + MAP_HEIGHT;
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });
  // Same as the trail page: the map drifts up slower than the page and stretches when pulled down
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(y.get(), [-200, 0, heroH], [-100, 0, heroH / 2], Extrapolation.CLAMP) },
      { scale: interpolate(y.get(), [-200, 0], [1.5, 1], Extrapolation.CLAMP) },
    ],
  }));

  const surveys = sortSurveys(submissions);
  // BORP's own volunteers say so; anyone else has been surveying since they joined
  const since = me.affiliation === 'borp' ? `BORP volunteer since ${me.borpSince ?? user.since}` : `Surveying since ${user.since}`;
  const miles = submissions.reduce((n, s) => n + s.miles, 0);
  const mapSurveys = surveys.flatMap((s): MapSurvey[] => {
    const trail = getTrail(s.trailId);
    return trail ? [{ id: s.id, trail, needsYou: submissionNeedsYou(s.status), label: `${trail.name}, ${SUBMISSION_LABEL[s.status]}` }] : [];
  });

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarClearance(insets.bottom) + 8 }}>
        <Animated.View style={heroStyle}>
          <SurveyMap width={width} height={heroH} surveys={mapSurveys} onPress={openSurvey} />
        </Animated.View>

        <View style={styles.body}>
          <Pressable
            onPress={() => router.push('/account/edit')}
            accessibilityRole="button"
            accessibilityLabel={`${user.name}, ${since}${miles ? `, ${miles.toFixed(1)} miles surveyed` : ''}`}
            accessibilityHint="Edit your profile"
            style={({ pressed }) => [styles.me, pressed && styles.mePressed]}>
            <View style={styles.avatarRing}>
              <ProfileAvatar user={user} size={AVATAR} />
            </View>
            <Text style={type.title} numberOfLines={1}>
              {user.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {since}
              {miles ? ` · ${miles.toFixed(1)} mi surveyed` : ''}
            </Text>
          </Pressable>

          <HowYouGoSection />

          {assigned.length ? (
            <Section title="Trails for you" variant="heading" gap={0}>
              {assigned.map((t, i) => (
                <ListRow
                  key={t.id}
                  onPress={() => router.push({ pathname: '/trail/[id]', params: { id: t.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.name}, ${t.priority ? 'high priority, ' : ''}${STATUS_LABEL[t.status]}, BORP asked you to survey it`}
                  divider={i > 0 && 'inset'}
                  dividerIndent={TEXT_INDENT}>
                  <View style={styles.thumb}>
                    <TrailSnapshot trail={t} variant="thumb" />
                  </View>
                  <View style={styles.flex}>
                    <Text style={type.rowTitle} numberOfLines={1}>
                      {t.name}
                    </Text>
                    <Text style={[type.rowDetail, styles.rowMeta]} numberOfLines={1}>
                      {t.priority ? <Text style={styles.navy}>High priority · </Text> : null}
                      {STATUS_LABEL[t.status]}
                    </Text>
                  </View>
                  <Chevron />
                </ListRow>
              ))}
            </Section>
          ) : null}

          <Section title="Surveys" variant="heading" gap={0} onPress={surveys.length > SURVEYS_SHOWN ? () => router.push('/account/surveys') : undefined} accessibilityHint={`See all ${surveys.length} surveys`}>
            {session ? <InProgress trailId={session.trailId} /> : null}
            {surveys.slice(0, SURVEYS_SHOWN).map((s, i) => (
              <SurveyRow key={s.id} sub={s} divider={i > 0 || !!session} />
            ))}
            {!surveys.length && !session ? <EmptyState title="No surveys yet" style={styles.empty} /> : null}
          </Section>

          {/* Nothing saved → no section (no "0 saved") */}
          {saved.length ? (
            <Section title="Saved" variant="heading" gap={0} onPress={() => router.push('/account/saved')} accessibilityHint="See all your saved trails">
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.cards}>
                {saved.map(id => (
                  <SavedCard key={id} trailId={id} width={CARD} />
                ))}
              </ScrollView>
            </Section>
          ) : null}
        </View>
      </Animated.ScrollView>

      {/* Your name slides down in a frosted bar once it scrolls under the status bar */}
      <TitleBar title={user.name} y={y} from={heroH + 40} to={heroH + 90} />

      <RoundButton label="Settings" onPress={() => router.push('/account/settings')} style={{ ...styles.gear, top: barButtonTop(insets.top) }}>
        <Icon name="gear" size={22} color={colors.ink} strokeWidth={1.7} />
      </RoundButton>
    </View>
  );
}

/* ---------- How you go on trails ---------- */

/** The one in use, named, with its limits on one line. Picking another or adding one is a page deeper. */
function HowYouGoSection() {
  const { aids, mobility } = useAccount();
  const name = mobility ? aidName(mobility) : 'Add yours';
  const detail = mobility ? limitsLine(mobility) : 'Compare trails with your limits';
  return (
    <Section title="How you go on trails" variant="heading" gap={0}>
      <ListRow
        onPress={() => router.push(howYouGoHref(aids.length))}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${detail}`}
        accessibilityHint={mobility ? (aids.length > 1 ? 'Pick another or edit' : 'Edit or add another') : 'Trail pages compare their readings with it'}>
        <View style={styles.kind}>
          {mobility ? <Icon name={AID_ICON[mobility.aid]} size={28} color={colors.ink} strokeWidth={1.6} /> : <Icon name="plus" size={24} color={colors.ink} strokeWidth={1.8} />}
        </View>
        <View style={styles.flex}>
          <Text style={type.rowTitle} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[type.rowDetail, styles.rowMeta]} numberOfLines={1}>
            {detail}
          </Text>
        </View>
        <Chevron />
      </ListRow>
    </Section>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.white },
  // 16 between sections: with the rows' 14 padding and the 44pt title's slack, about 40 of white between one
  // section's last line and the next title, as on the trail page (36 here read as ~64)
  body: { paddingHorizontal: GUTTER, gap: 16, backgroundColor: colors.white },

  // You: the photo sits half over the map's bottom edge, in a white ring that cuts it out of the map
  me: { marginTop: -(AVATAR / 2 + RING), marginBottom: 14, alignItems: 'flex-start' },
  mePressed: { opacity: 0.7 },
  avatarRing: { padding: RING, borderRadius: AVATAR / 2 + RING, backgroundColor: colors.white, marginLeft: -RING, marginBottom: 10 },
  meta: { fontSize: 15, color: colors.secondary, marginTop: 2, fontVariant: ['tabular-nums'] },

  gear: { position: 'absolute', right: 16 },

  kind: { width: 32, alignItems: 'center' },
  rowMeta: { marginTop: 2, fontVariant: ['tabular-nums'] },

  empty: { paddingTop: 8 },
  thumb: { width: 64, height: 64, borderRadius: 14, overflow: 'hidden', backgroundColor: trailColors.mapLand },
  navy: { color: colors.navy },

  bleed: { marginHorizontal: -GUTTER, marginTop: 8 },
  cards: { paddingHorizontal: GUTTER, gap: 14 },

});
