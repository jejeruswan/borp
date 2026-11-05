// The top of the profile: every trail you've surveyed, as its photo on one map of the Bay Area, like the
// Places map in Apple Photos. The map is the "how much have I done" picture, so the page needs no stat row.
// The survey BORP sent back carries the navy "!" and sits on top. Markers pop in once, in date order.
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';

import { AttentionMark } from '@/components/trails/status';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { BAY_MAP, BAY_SIZE, BAY_TRAILHEADS } from '@/data/bay-map';
import { TRAIL_PHOTOS } from '@/data/trail-photos';
import type { Trail } from '@/data/trails';
import { colors, spring } from '@/theme';

export type MapSurvey = { id: string; trail: Trail; needsYou: boolean; label: string };

const MARKER = 44;
const RIM = 3;
const BADGE = 18;

/** Fills width × height like `cover`, and places each trailhead with the same maths. */
export function SurveyMap({ width, height, surveys, onPress }: { width: number; height: number; surveys: MapSurvey[]; onPress: (id: string) => void }) {
  const reduceMotion = useReducedMotion();
  const scale = Math.max(width / BAY_SIZE.width, height / BAY_SIZE.height);
  const w = BAY_SIZE.width * scale;
  const h = BAY_SIZE.height * scale;
  const left = (width - w) / 2;
  const top = (height - h) / 2;
  // One marker per trail (the latest survey), the one that needs you drawn last so it's on top
  const seen = new Set<string>();
  const markers = surveys.filter(s => BAY_TRAILHEADS[s.trail.id] && !seen.has(s.trail.id) && seen.add(s.trail.id));
  markers.sort((a, b) => Number(a.needsYou) - Number(b.needsYou));

  return (
    <View style={{ width, height, overflow: 'hidden' }} accessible={false}>
      <Image source={BAY_MAP} style={{ position: 'absolute', left, top, width: w, height: h }} accessibilityIgnoresInvertColors />
      {markers.map((s, i) => {
        const [fx, fy] = BAY_TRAILHEADS[s.trail.id];
        const photo = TRAIL_PHOTOS[s.trail.id]?.image;
        return (
          <Animated.View
            key={s.trail.id}
            entering={reduceMotion ? undefined : ZoomIn.delay(160 + i * 90).springify(spring.pop.duration).dampingRatio(spring.pop.dampingRatio)}
            style={[styles.marker, { left: left + fx * w - MARKER / 2, top: top + fy * h - MARKER / 2 }]}>
            <Pressable
              onPress={() => onPress(s.id)}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={s.label}
              style={({ pressed }) => [styles.face, pressed && styles.pressed]}>
              {photo ? <Image source={photo} style={styles.photo} accessibilityIgnoresInvertColors /> : <TrailSnapshot trail={s.trail} variant="thumb" />}
            </Pressable>
            {s.needsYou ? (
              <View style={styles.badge} pointerEvents="none">
                <AttentionMark size={BADGE} />
              </View>
            ) : null}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Shadow on the outer view, since the face clips its photo
  marker: {
    position: 'absolute',
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  face: { position: 'absolute', left: RIM, top: RIM, right: RIM, bottom: RIM, borderRadius: MARKER / 2, overflow: 'hidden', backgroundColor: colors.fill },
  pressed: { transform: [{ scale: 0.92 }] },
  photo: { width: '100%', height: '100%' },
  badge: { position: 'absolute', right: -5, top: -5, width: BADGE + 4, height: BADGE + 4, borderRadius: (BADGE + 4) / 2, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
