// Trail details — not in Figma yet. A system, not a poster: each section answers one question, in the
// order a person asks them, with one headline each and the details one tap deeper.
//   1. What is it?            photos (swipe, tap for full screen), status, name, park and length
//   2. Can I do it?           the key readings, compared with *how you go* (or the guideline)
//   3. Where are the tricky   the route map with a pin per flagged spot, a list that mirrors the pins,
//      parts, how do I get     and Directions into Apple Maps / Google Maps (they show time from home)
//      there?
//   4. What's at the start?   parking, restroom, water
//   5. More                   grade and surface, a row that opens its own page
// Every piece has to change what someone does next; if it's only "nice to know", it isn't here.
// No boxes except the map itself; groups are space and hairlines. Anything outside a limit says how in
// navy words ("Over your 6%"), never a warning glyph. Navy stays that rare: the route, links and icons are black.
import { type ComponentRef, type ReactNode, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';

import { Frost, Glass } from '@/components/glass';
import { CaretLeft } from '@/components/icons';
import { compareReading, keyReadings, problemSpots, readingWord, splitUnit, trailTime } from '@/components/trails/access';
import { MAPS_APPS, type MapsApp, openInMaps } from '@/components/trails/directions';
import { Icon, type IconName } from '@/components/trails/icons';
import { PhotoCarousel } from '@/components/trails/photo-carousel';
import { type Anchor, PullDownMenu } from '@/components/trails/pull-down-menu';
import { RouteMap } from '@/components/trails/route-map';
import { GlassHeart, useSave } from '@/components/trails/save-heart';
import { StatusLabel } from '@/components/trails/status';
import { Button, PillButton } from '@/components/ui';
import { trailPhotos } from '@/data/trail-photos';
import type { Trail, TrailheadKey } from '@/data/trails';
import { aidFor, useAccount } from '@/state/account';
import { useLocation } from '@/state/location';
import { formatElapsed, useElapsed, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

const HERO_HEIGHT = 340;
const SHEET = 24; // the page rides up over the photo's bottom edge on rounded corners, Airbnb-style
const GUTTER = 24; // same side padding as the Trails list
const BAR_HEIGHT = 56; // compact title bar, below the status bar: the 44pt buttons with 6pt above and below
const BUTTON_TOP = (BAR_HEIGHT - 44) / 2;
// What changes your trip: where to park, a restroom, whether to bring water. The sign is the survey's
// business (it's re-checked there), not a visitor's.
const TRAILHEAD: Exclude<TrailheadKey, 'sign'>[] = ['parking', 'restroom', 'water'];

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/trails'));

export default function TrailDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTrail } = useTrails();
  const trail = getTrail(id);
  const insets = useSafeAreaInsets();
  const [menu, setMenu] = useState<Anchor | null>(null);
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });

  // The photo drifts up slower than the page, and stretches when pulled down
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(y.get(), [-200, 0, HERO_HEIGHT], [-100, 0, HERO_HEIGHT / 2], Extrapolation.CLAMP) },
      { scale: interpolate(y.get(), [-200, 0], [1.5, 1], Extrapolation.CLAMP) },
    ],
  }));
  // The frosted title bar slides down once the name scrolls under the status bar (sliding, not fading:
  // a fading blur renders badly on iOS)
  const barH = insets.top + BAR_HEIGHT;
  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(y.get(), [HERO_HEIGHT - 40, HERO_HEIGHT + 10], [-barH, 0], Extrapolation.CLAMP) }],
  }));

  if (!trail) {
    return (
      <View style={[styles.screen, styles.missing]}>
        <Text style={styles.secondary}>This trail isn’t in the list anymore.</Text>
        <Button label="Back to trails" onPress={() => router.replace('/trails')} style={styles.missingButton} />
      </View>
    );
  }

  const readings = keyReadings(trail);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 + insets.bottom }}>
        <Animated.View style={heroStyle}>
          <PhotoCarousel trail={trail} height={HERO_HEIGHT} covered={SHEET} />
        </Animated.View>

        <View style={styles.body}>
          <TitleBlock trail={trail} />
          {readings ? <ForYou readings={readings} /> : <FirstSurvey trail={trail} />}
          <MapSection trail={trail} onDirections={setMenu} />
          {trail.trailhead ? <Trailhead trail={trail} /> : null}
          <More trail={trail} hasReadings={!!readings} />
          <Credits trail={trail} />
        </View>
      </Animated.ScrollView>

      <Animated.View style={[styles.bar, { height: barH }, barStyle]} pointerEvents="none">
        <Frost style={[StyleSheet.absoluteFill, styles.barFrost, { paddingTop: insets.top }]}>
          <Text style={styles.barTitle} numberOfLines={1}>
            {trail.name}
          </Text>
        </Frost>
      </Animated.View>

      <Glass radius={22} style={[styles.back, { top: insets.top + BUTTON_TOP }]}>
        <Pressable onPress={goBack} hitSlop={4} accessibilityRole="button" accessibilityLabel="Back" style={({ pressed }) => [styles.backHit, pressed && styles.pressed]}>
          <CaretLeft size={22} />
        </Pressable>
      </Glass>
      <SaveHeart trail={trail} top={insets.top + BUTTON_TOP} />

      <SurveyCta trail={trail} bottomInset={insets.bottom} />

      {menu ? (
        <PullDownMenu<MapsApp>
          anchor={menu}
          options={MAPS_APPS}
          onChange={app => openInMaps(trail, app)}
          onClose={() => setMenu(null)}
          accessibilityLabel="Open directions in"
        />
      ) : null}
    </View>
  );
}

/* ---------- Save ---------- */

/** Across from Back. Saved trails are listed in the profile, and hearted on their cards. */
function SaveHeart({ trail, top }: { trail: Trail; top: number }) {
  const save = useSave(trail.id, trail.name);
  return <GlassHeart save={save} style={{ ...styles.save, top }} />;
}

/* ---------- 1. What is it? ---------- */

function TitleBlock({ trail }: { trail: Trail }) {
  const { mobility } = useAccount();
  return (
    <View style={styles.title}>
      <StatusLabel status={trail.status} isNew={trail.isNew} since={trail.last} />
      <Text style={styles.name} accessibilityRole="header">
        {trail.name}
      </Text>
      {/* What it is; how far it is from you lives with Directions, under the map */}
      <Text style={styles.secondary}>
        {trail.park} · {trail.miles} mi · {trailTime(trail, mobility)}
      </Text>
    </View>
  );
}

/* ---------- 2. Can I do it? ---------- */

type KeyReadings = NonNullable<ReturnType<typeof keyReadings>>;

/** The caption is the answer: "✓ Within limits for your chair ›" (navy ✗ "Outside…" when a reading is over),
 *  caption-sized like every other section's, so there's no extra layer between it and the numbers. It's also
 *  the link to How you go (the list of their chairs, walker…), so there's no button beside it. Under it the
 *  big numbers; the one that's over repeats the navy ✗ and says what's wrong ("✗ Too steep"), fine ones just
 *  say what they are. "Within limits", never "you can go": that's theirs to decide. Only the readings that
 *  apply to you: a cane or crutches fit any path, so no width. Nothing set: the caption is the invitation
 *  ("Set how you go ›") and the words compare with the guideline. */
function ForYou({ readings }: { readings: KeyReadings }) {
  const { mobility } = useAccount();
  const items = [
    { c: readings.width, spoken: 'Narrowest width' },
    { c: readings.grade, spoken: 'Steepest grade' },
    { c: readings.cross, spoken: 'Cross slope' },
  ]
    .filter(({ c }) => !(c.icon === 'width' && mobility && mobility.width === undefined))
    .map(it => ({ ...it, ...readingWord(it.c, mobility) }));
  const over = items.some(it => it.outside);
  return (
    <Group
      gap={32}
      caption={mobility ? `${over ? 'Outside' : 'Within'} limits for ${aidFor(mobility)}` : 'Set how you go'}
      lead={mobility ? <Icon name={over ? 'x' : 'check'} size={13} color={over ? colors.navy : colors.ink} strokeWidth={2.6} /> : undefined}
      onPress={() => router.push('/account/how-you-go')}
      accessibilityHint={mobility ? 'Change how you go on trails' : 'Readings are compared with the accessibility guideline until you do'}>
      <View style={styles.readings}>
        {items.map(({ c, spoken, word, outside }) => {
          const [num, unit] = splitUnit(c.value);
          const vs = compareReading(c, mobility);
          return (
            <View key={spoken} style={styles.reading} accessible accessibilityLabel={`${spoken} ${c.value}${vs ? `, ${vs.text}` : ''}`}>
              <Text style={styles.readingValue}>
                {num}
                <Text style={styles.readingUnit}>{unit === '%' ? unit : ` ${unit}`}</Text>
              </Text>
              <View style={styles.word}>
                {outside ? <Icon name="x" size={12} color={colors.navy} strokeWidth={2.8} /> : null}
                <Text style={[styles.readingLabel, outside && styles.readingOutside]}>{word}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </Group>
  );
}

/** Never surveyed: say so once, and keep any notes from whoever added it. */
function FirstSurvey({ trail }: { trail: Trail }) {
  return (
    <View style={styles.first}>
      <Text style={styles.firstTitle}>No access data yet</Text>
      <Text style={styles.secondary}>Your survey will be the first.</Text>
      {trail.addedNotes ? <Text style={styles.note}>“{trail.addedNotes}”</Text> : null}
    </View>
  );
}

/* ---------- 3. Where are the tricky parts, and how do I get there? ---------- */

function MapSection({ trail, onDirections }: { trail: Trail; onDirections: (a: Anchor) => void }) {
  const { distanceTo } = useLocation();
  const button = useRef<ComponentRef<typeof View>>(null);
  const spots = problemSpots(trail);
  const open = () => {
    // One maps app (Android): straight there. Otherwise ask which, from the button
    if (MAPS_APPS.length === 1) return openInMaps(trail, MAPS_APPS[0].key);
    button.current?.measureInWindow((x, y, width, height) => onDirections({ x, y, width, height }));
  };
  return (
    <Group gap={16} caption={spots.length ? `${spots.length} ${spots.length === 1 ? 'spot' : 'spots'} to know` : 'Map'}>
      <RouteMap trail={trail} spots={spots} />
      <View style={styles.directions}>
        <Text style={styles.distance}>{distanceTo(trail).long}</Text>
        <View ref={button} collapsable={false}>
          <PillButton
            label="Directions"
            icon={<Icon name="directions" size={17} color={colors.ink} strokeWidth={1.9} />}
            onPress={open}
            style={styles.directionsPill}
            accessibilityLabel="Directions to the trailhead"
          />
        </View>
      </View>
    </Group>
  );
}

/* ---------- 4. What's at the start? ---------- */

const TRAILHEAD_ICON: Record<(typeof TRAILHEAD)[number], IconName> = { parking: 'parking', restroom: 'restroom', water: 'water' };
// How far each glyph sits in from its 24pt box, so its left edge lines up with the words under it
const TRAILHEAD_INSET: Record<(typeof TRAILHEAD)[number], number> = { parking: 4, restroom: 5.5, water: 6 };
const TRAILHEAD_SPOKEN: Record<(typeof TRAILHEAD)[number], string> = { parking: 'Parking', restroom: 'Restroom', water: 'Water' };

/** Three across, like the readings. "At trailhead" under a restroom repeats the caption, so it goes. */
function Trailhead({ trail }: { trail: Trail }) {
  const th = trail.trailhead!;
  return (
    <Group caption="At the trailhead">
      <View style={styles.readings}>
        {TRAILHEAD.map(key => {
          const item = th[key];
          const detail = item.detail === 'At trailhead' ? null : item.detail;
          return (
            <View key={key} style={styles.cell} accessible accessibilityLabel={`${TRAILHEAD_SPOKEN[key]}: ${item.value}${detail ? `, ${detail}` : ''}`}>
              <View style={{ marginLeft: -TRAILHEAD_INSET[key] }}>
                <Icon name={TRAILHEAD_ICON[key]} size={24} color={colors.ink} strokeWidth={1.5} />
              </View>
              <Text style={styles.cellValue}>{item.value}</Text>
              {detail ? <Text style={styles.cellDetail}>{detail}</Text> : null}
            </View>
          );
        })}
      </View>
    </Group>
  );
}

/* ---------- 5. More ---------- */

// No "Past surveys": who surveyed it, when and how many pins changed nothing anyone does here. The date
// that matters is already on the status line.
function More({ trail, hasReadings }: { trail: Trail; hasReadings: boolean }) {
  const params = { id: trail.id };
  const rows = [
    // The surface, not the gain: whether it's paved or gravel decides more than how many feet it climbs,
    // whichever way you go, and it's the one thing on that page the readings up top don't say
    hasReadings && { label: 'Grade and surface', value: surfaceOf(trail), onPress: () => router.push({ pathname: '/trail/[id]/access', params }) },
  ].filter(Boolean) as { label: string; value: string; onPress: () => void }[];
  if (!rows.length) return null;
  return (
    <View style={styles.more}>
      {rows.map((r, i) => (
        <Pressable
          key={r.label}
          onPress={r.onPress}
          accessibilityRole="button"
          accessibilityLabel={`${r.label}, ${r.value}`}
          style={({ pressed }) => [styles.moreRow, i > 0 && styles.divider, pressed && styles.moreRowPressed]}>
          <Text style={styles.moreLabel}>{r.label}</Text>
          <Text style={styles.moreValue} numberOfLines={1}>
            {r.value}
          </Text>
          <Icon name="next" size={16} color={colors.quaternary} strokeWidth={2} />
        </Pressable>
      ))}
    </View>
  );
}

/** The surveyed surface ("Boardwalk, gravel") when there is one, else the trail's listed one. */
const surfaceOf = (trail: Trail) => trail.conditions?.find(c => c.icon === 'surface')?.value ?? trail.surface;

/* ---------- Credits (the photo licenses ask for them) ---------- */

function Credits({ trail }: { trail: Trail }) {
  const photos = trailPhotos(trail.id);
  return (
    <View style={styles.credits}>
      {photos.length ? (
        <Text style={styles.credit}>
          {photos.length === 1 ? 'Photo' : 'Photos'}: {photos.map(p => `${p.credit.author} (${p.credit.license})`).join(', ')}
        </Text>
      ) : null}
      <Text style={styles.credit}>Map: Apple Maps · route © OpenStreetMap contributors</Text>
    </View>
  );
}

/* ---------- Shared pieces ---------- */

/** A quiet grey caption over its content. With `onPress`, the caption is a link: black with a chevron,
 *  like every other tappable word on the page, opening its own page. */
function Group({ caption, lead, onPress, accessibilityHint, gap = 24, children }: { caption: string; lead?: ReactNode; onPress?: () => void; accessibilityHint?: string; gap?: number; children: ReactNode }) {
  return (
    <View style={{ gap }}>
      {onPress ? (
        <Pressable onPress={onPress} hitSlop={12} accessibilityRole="link" accessibilityHint={accessibilityHint} style={({ pressed }) => [styles.groupHead, pressed && styles.pressed]}>
          {lead}
          <Text style={[styles.caption, styles.captionLink]}>{caption}</Text>
          <Icon name="next" size={12} color={colors.ink} strokeWidth={2.4} />
        </Pressable>
      ) : (
        <Text style={styles.caption} accessibilityRole="header">
          {caption}
        </Text>
      )}
      {children}
    </View>
  );
}

/* ---------- Start / resume ---------- */

/** Start survey, or Resume survey when one is paused on this trail. First-timers see the primer first. */
function SurveyCta({ trail, bottomInset }: { trail: Trail; bottomInset: number }) {
  const { session, primerSeen } = useSurvey();
  const mine = session?.trailId === trail.id ? session : null;
  const elapsed = useElapsed(mine);
  const params = { id: trail.id };
  const start = () => router.push({ pathname: primerSeen ? '/survey/[id]' : '/survey/[id]/primer', params });
  const resume = () => router.push({ pathname: '/survey/[id]/session', params });
  // Just the button: no line of small print under it. The paused time stays with the screen reader.
  return (
    <Frost style={[styles.cta, { paddingBottom: Math.max(bottomInset, 16) }]}>
      <Button
        label={mine ? 'Resume survey' : 'Start survey'}
        accessibilityHint={mine ? `Paused at ${formatElapsed(elapsed)}, saved on this phone` : 'Works offline'}
        onPress={mine ? resume : start}
        style={styles.ctaButton}
      />
    </Frost>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  missing: { alignItems: 'center', justifyContent: 'center', gap: 16, padding: GUTTER },
  missingButton: { alignSelf: 'stretch' },
  pressed: { opacity: 0.6 },
  secondary: { fontSize: 15, lineHeight: 20, color: colors.secondary },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },

  body: { marginTop: -SHEET, borderTopLeftRadius: SHEET, borderTopRightRadius: SHEET, backgroundColor: colors.white, paddingTop: 32, paddingHorizontal: GUTTER, gap: 56 },

  title: { gap: 8 },
  name: { fontSize: 28, lineHeight: 34, fontWeight: '600', letterSpacing: -0.4, color: colors.ink, marginTop: 2 },

  groupHead: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4 },
  caption: { fontSize: 13, fontWeight: '600', color: colors.tertiary },
  captionLink: { color: colors.ink },

  // Instrument readings: the number carries the weight, the unit and caption stay small
  readings: { flexDirection: 'row' },
  reading: { flex: 1, gap: 8, paddingRight: 8 },
  readingValue: { fontSize: 32, lineHeight: 36, fontWeight: '600', letterSpacing: -0.5, color: colors.ink, fontVariant: ['tabular-nums'] },
  readingUnit: { fontSize: 16, fontWeight: '500', letterSpacing: 0, color: colors.tertiary },
  readingLabel: { fontSize: 13, color: colors.secondary },
  // The over one: the headline's navy ✗, small, and its words in navy
  word: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  readingOutside: { fontWeight: '600', color: colors.navy },

  first: { gap: 8 },
  firstTitle: { fontSize: 20, fontWeight: '600', color: colors.ink },
  note: { fontSize: 15, lineHeight: 21, color: colors.ink, marginTop: 12 },

  directions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  directionsPill: { height: 40, paddingHorizontal: 16, borderRadius: 20 },
  distance: { flex: 1, fontSize: 15, color: colors.secondary },

  // Same type as the readings' captions, so the two rows read as one system
  cell: { flex: 1, alignItems: 'flex-start', gap: 4, paddingRight: 8 },
  cellValue: { fontSize: 16, fontWeight: '500', color: colors.ink, marginTop: 12 },
  cellDetail: { fontSize: 13, color: colors.secondary },

  // Full bleed, hairlines and press highlight alike, like the other lists
  more: { marginTop: -16, marginHorizontal: -GUTTER, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline },
  moreRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: GUTTER },
  moreRowPressed: { backgroundColor: colors.fill },
  moreLabel: { fontSize: 16, color: colors.ink },
  moreValue: { flex: 1, textAlign: 'right', fontSize: 15, color: colors.tertiary },

  credits: { gap: 4, marginTop: -24 },
  credit: { fontSize: 12, lineHeight: 16, color: colors.tertiary },

  bar: { position: 'absolute', top: 0, left: 0, right: 0 },
  barFrost: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 72, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
  barTitle: { fontSize: 17, fontWeight: '600', color: colors.ink },

  back: { position: 'absolute', left: 16 },
  save: { position: 'absolute', right: 16 },
  backHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },

  // Frosted, so the page reads through it; the main action sits in thumb reach
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: GUTTER, gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  ctaButton: { height: 56, borderRadius: 28 },
});
