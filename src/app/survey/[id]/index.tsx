// Get ready (step 1 of 3) — not in Figma yet. Done at home or in the car: save the trail's map for
// offline, check gear, and see what to re-check (resurvey) or what to measure (first survey).
// The offline map is a real map preview under a white veil; downloading pulls the veil back left to
// right, so the map fills in as it saves. Every mark here is black (ring, done disc, ticks): nothing on
// this page needs you more than the next, so no navy. Bring is a checklist like Reminders: the circle
// leads, no glyph (the words say it). The measure rows keep their glyphs; a re-check spot on the trail
// leads with the grey disc it wears on the session's map (the same mark leads its row there and on the
// wrap-up), so it's learnt here before the walk. Trailhead re-checks keep their line glyph.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';

import { ListRow, Section, divider } from '@/components/list';
import { SurveyScreen } from '@/components/survey/parts';
import { SpotGlyph, spotIcon } from '@/components/survey/session-map';
import { problemSpots } from '@/components/trails/access';
import { Icon, type IconName } from '@/components/trails/icons';
import { RoundButton } from '@/components/trails/parts';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { Button, PillButton } from '@/components/ui';
import { CAPTURE, GEAR, OFFLINE_PACK_MB, recheckItems } from '@/data/survey';
import type { Trail } from '@/data/trails';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors, overlay, trailColors, type } from '@/theme';

export default function GetReadyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);
  if (!trail) return null;

  return (
    <SurveyScreen
      step={1}
      title="Get ready"
      subtitle={trail.name}
      right={
        <RoundButton label="How surveys work" onPress={() => router.push({ pathname: '/survey/[id]/primer', params: { id, review: '1' } })}>
          <Icon name="help" size={24} color={colors.stone} strokeWidth={1.8} />
        </RoundButton>
      }
      cta={<Button label="I’m at the trailhead" onPress={() => router.push({ pathname: '/survey/[id]/trailhead', params: { id } })} size="large" />}>
      <OfflineMap trail={trail} />
      <Gear />
      <WhatToCheck trail={trail} />
    </SurveyScreen>
  );
}

/* ---------- Offline map ---------- */

function OfflineMap({ trail }: { trail: Trail }) {
  const { offline, saveOffline } = useSurvey();
  const { status, progress } = offline(trail.id);
  const saved = status === 'saved';
  const mb = Math.round(progress * OFFLINE_PACK_MB);

  // The veil's left edge follows the download, eased between the progress ticks
  const revealed = useSharedValue(saved ? 1 : progress);
  useEffect(() => {
    revealed.set(withTiming(saved ? 1 : progress, { duration: 260, easing: Easing.out(Easing.quad) }));
  }, [progress, saved, revealed]);
  const veil = useAnimatedStyle(() => ({ left: `${revealed.get() * 100}%` }));

  const detail =
    status === 'downloading' ? `${mb} of ${OFFLINE_PACK_MB} MB` : saved ? 'Works without signal' : `About ${OFFLINE_PACK_MB} MB`;

  return (
    <View style={styles.offline}>
      <View style={styles.map}>
        <TrailSnapshot trail={trail} variant="card" />
        <Animated.View style={[styles.veil, veil]} />
      </View>
      <View style={styles.offlineRow} accessibilityLiveRegion="polite">
        <View style={styles.flex}>
          <Text style={styles.rowTitle}>{saved ? 'Map downloaded' : 'Offline map'}</Text>
          <Text style={[type.rowDetail, styles.tabular]}>{detail}</Text>
        </View>
        {status === 'none' ? (
          <PillButton
            label="Download"
            icon={<Icon name="download" size={17} color={colors.ink} strokeWidth={2} />}
            onPress={() => saveOffline(trail.id)}
            accessibilityLabel={`Download offline map with the last survey and guides, about ${OFFLINE_PACK_MB} megabytes`}
          />
        ) : status === 'downloading' ? (
          <ProgressRing progress={progress} />
        ) : (
          <View style={styles.doneMark} accessible accessibilityLabel="Downloaded">
            <Icon name="check" size={18} color={colors.white} strokeWidth={2.4} />
          </View>
        )}
      </View>
    </View>
  );
}

function ProgressRing({ progress, size = 30 }: { progress: number; size?: number }) {
  const r = (size - 4) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.hairline} strokeWidth={3} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray={`${c * progress} ${c}`} />
      </Svg>
    </View>
  );
}

/* ---------- Gear ---------- */

function Gear() {
  const [packed, setPacked] = useState<Record<string, boolean>>({});
  return (
    <Section title="Bring">
      <View>
        {GEAR.map((g, i) => {
          const on = !!packed[g.key];
          return (
            <ListRow
              key={g.key}
              divider={i > 0 && 'inset'}
              onPress={() => setPacked(p => ({ ...p, [g.key]: !on }))}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={g.detail ? `${g.label}, ${g.detail}` : g.label}>
              <View style={[styles.box, on && styles.boxOn]}>{on ? <Icon name="check" size={14} color={colors.white} strokeWidth={2.6} /> : null}</View>
              <View style={styles.flex}>
                <Text style={[styles.rowTitle, on && styles.done]}>{g.label}</Text>
                {g.detail ? <Text style={[type.rowDetail, styles.tabular, on && styles.done]}>{g.detail}</Text> : null}
              </View>
            </ListRow>
          );
        })}
      </View>
    </Section>
  );
}

/* ---------- What to check ---------- */

function WhatToCheck({ trail }: { trail: Trail }) {
  // First survey: what to measure, with a one-line how-to each (first-timers need it)
  if (!trail.conditions) {
    return (
      <Section title="You’ll measure">
        <View>
          {CAPTURE.map((c, i) => (
            <Row key={c.label} icon={c.icon} title={c.label} detail={c.detail} divider={i > 0} />
          ))}
        </View>
      </Section>
    );
  }

  // Resurvey: the section title already says these were flagged, so no explainer. A spot on the trail
  // leads with the grey disc it wears on the session's map; a trailhead item keeps its line glyph
  const items = recheckItems(trail);
  const spots = new Set(problemSpots(trail).map(s => s.key));
  return (
    <Section title="Re-check first" aside={`${trail.last} survey`}>
      <View>
        {items.length ? (
          items.map((r, i) => (
            <Row key={r.key} icon={spots.has(r.key) ? spotIcon(r.key, r.icon) : r.icon} spot={spots.has(r.key)} title={r.label} detail={r.was} divider={i > 0} />
          ))
        ) : (
          <Row icon="check" title="Nothing flagged last time" detail="Pin anything that’s changed" divider={false} />
        )}
      </View>
    </Section>
  );
}

function Row({ icon, spot, title, detail, divider: line }: { icon: IconName; spot?: boolean; title: string; detail?: string; divider: boolean }) {
  return (
    <View style={[styles.row, line && divider]} accessible accessibilityLabel={`${title}${spot ? ', a spot on the map' : ''}${detail ? `, ${detail}` : ''}`}>
      <View style={styles.glyph}>
        {spot ? <SpotGlyph icon={icon} size={24} /> : <Icon name={icon} size={24} color={colors.ink} strokeWidth={1.5} />}
      </View>
      <View style={styles.flex}>
        <Text style={styles.rowTitle}>{title}</Text>
        {detail ? <Text style={[type.rowDetail, styles.tabular]}>{detail}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },

  offline: { gap: 14 },
  map: { height: 156, borderRadius: 16, overflow: 'hidden', backgroundColor: trailColors.mapLand },
  // Not downloaded yet: the map is there but faded back
  veil: { position: 'absolute', top: 0, bottom: 0, right: 0, backgroundColor: overlay.veil },
  offlineRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  doneMark: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },

  // The same height and padding as ListRow, so the checklist and the static lists line up
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 14 },
  glyph: { width: 24, alignItems: 'center' },
  // A list item, not a name: 17 regular, like a reminder
  rowTitle: { fontSize: 17, lineHeight: 22, color: colors.ink },
  // Packed: struck through and greyed, like a ticked reminder
  done: { color: colors.tertiary, textDecorationLine: 'line-through' },
  box: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: colors.quaternary, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.ink, borderColor: colors.ink },
});
