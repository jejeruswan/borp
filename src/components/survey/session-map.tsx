// The survey session map: an Apple Maps snapshot of this trail with the route drawn faintly. While
// recording, "you" walk the real route from the trailhead at a fake, demo-friendly pace, tracing the
// walked part in solid black. Pins sit where they were dropped. The map pans to keep you (or the pin being
// edited) just above the sheet; `overview` zooms out to the whole trail and every pin instead (pins keep their
// size, like Apple Maps' markers). Trails without a snapshot fall back to the placeholder topo image.
import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';

import { Icon, type IconName } from '@/components/trails/icons';
import { PIN_KINDS, pinIcon } from '@/data/survey';
import { SESSION_SIZE, TRAIL_SESSION_MAPS } from '@/data/trail-session-maps';
import type { Mark } from '@/data/trails';
import { colors, shadow, spring } from '@/theme';

const FALLBACK = require('../../../assets/images/trail-map.png'); // 864 × 1024
const FALLBACK_SIZE = { width: 864, height: 1024 };
/** Trail A traced off the placeholder map, as fractions of the image, starting at the "P" trailhead. */
const FALLBACK_ROUTE: [number, number][] = (
  [
    [203, 968], [210, 955], [257.5, 917.5], [285, 887.5], [300, 880], [315, 895], [352.5, 905], [370, 885],
    [385, 862.5], [395, 857.5], [420, 870], [445, 877.5], [462.5, 865], [472.5, 872.5], [482.5, 890],
    [510, 890], [545, 882.5], [577.5, 891],
  ] as [number, number][]
).map(([x, y]) => [x / FALLBACK_SIZE.width, y / FALLBACK_SIZE.height]);

/** The map image, its aspect and the walkable route for a trail. */
export function sessionMap(trailId: string) {
  const m = TRAIL_SESSION_MAPS[trailId];
  return m
    ? { image: m.image, aspect: SESSION_SIZE.height / SESSION_SIZE.width, route: m.route }
    : { image: FALLBACK, aspect: FALLBACK_SIZE.height / FALLBACK_SIZE.width, route: FALLBACK_ROUTE };
}

/** Prototype pace: the whole route takes 6 minutes of recording, so the walk is visible in a demo. */
const WALK_MS = 6 * 60_000;

export type MapPoint = { x: number; y: number };

/** Where you are after `elapsed` ms of recording: map fractions, 0–1 progress, and the walked trace. */
export function walkPosition(elapsed: number, route: [number, number][] = FALLBACK_ROUTE, aspect = 1): MapPoint & { progress: number; trace: [number, number][] } {
  // Measure in screen proportions so tall and wide maps walk at an even pace
  const seg = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], (y - route[i][1]) * aspect));
  const total = seg.reduce((a, b) => a + b, 0);
  const progress = Math.min(1, elapsed / WALK_MS);
  let left = progress * total;
  const trace: [number, number][] = [route[0]];
  for (let i = 0; i < seg.length; i++) {
    const [ax, ay] = route[i];
    const [bx, by] = route[i + 1];
    if (left <= seg[i]) {
      const t = seg[i] ? left / seg[i] : 0;
      const p: [number, number] = [ax + (bx - ax) * t, ay + (by - ay) * t];
      trace.push(p);
      return { x: p[0], y: p[1], progress, trace };
    }
    left -= seg[i];
    trace.push(route[i + 1]);
  }
  const [x, y] = route[route.length - 1];
  return { x, y, progress, trace };
}

/** A point `f` (0–1) of the way along a route, measured in screen proportions. */
export function routePoint(f: number, route: [number, number][], aspect: number): MapPoint {
  const { x, y } = walkPosition(f * WALK_MS, route, aspect);
  return { x, y };
}

/** `last` = a spot the last survey flagged, still to re-check: grey, so it never reads as one of your pins. */
export type MapPin = MapPoint & { id: string; n: number; icon?: IconName; mark?: Mark; needsDetails?: boolean; last?: boolean; label?: string };

/** Solid grey for last-survey spots (secondary text over white), so it stays opaque on the map. */

type Props = {
  trailId: string;
  /** Height of the bottom sheet, so the focus point sits just above it. */
  bottom: number;
  you: MapPoint;
  trace: [number, number][];
  pins: MapPin[];
  /** The pin open in the sheet; it's drawn selected and the map centres on it instead of you. */
  activeId?: string;
  /** Zoomed out to the whole trail, you and every pin, above the sheet; the selected pin stays lifted. */
  overview?: boolean;
  onPinPress: (id: string) => void;
};

const AnimatedPolyline = Animated.createAnimatedComponent(Polyline);
// Room kept around the route and pins when zoomed out, for the pin heads and their shadows
const EDGE = 32;

export function SessionMap({ trailId, bottom, you, trace, pins, activeId, overview, onPinPress }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const map = sessionMap(trailId);
  // The map image is laid out once at the following zoom; zooming out scales it (and moves the pins to match)
  const w = Math.max(W * 1.6, SESSION_SIZE.width);
  const h = w * map.aspect;
  const floor = H - bottom + 24 - h; // never show past the map's bottom edge, under the sheet's top

  let s = 1;
  let left: number;
  let top: number;
  if (overview) {
    // Frame the route, every pin and you between the top bar and the sheet
    const xs = [...map.route.map(p => p[0]), ...pins.map(p => p.x), you.x].map(x => x * w);
    const ys = [...map.route.map(p => p[1]), ...pins.map(p => p.y), you.y].map(y => y * h);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const areaTop = insets.top + 56 + EDGE;
    const areaBottom = H - bottom - EDGE;
    const fit = Math.min((W - 2 * EDGE) / Math.max(1, x1 - x0), (areaBottom - areaTop) / Math.max(1, y1 - y0));
    // Never closer than following, never so far out that the map's edges show
    s = Math.min(1, Math.max(fit, W / w, (H - bottom + 24) / h));
    left = clamp(W / 2 - (s * (x0 + x1)) / 2, W - s * w, 0);
    top = clamp((areaTop + areaBottom) / 2 - (s * (y0 + y1)) / 2, H - bottom + 24 - s * h, 0);
  } else {
    const focus = pins.find(p => p.id === activeId) ?? you;
    // Focus point a little left of centre and just above the sheet, never showing past the map's edges
    left = clamp(W * 0.45 - focus.x * w, W - w, 0);
    top = clamp(H - bottom - 64 - focus.y * h, floor, 0);
  }

  const tx = useSharedValue(left);
  const ty = useSharedValue(top);
  const sc = useSharedValue(s);
  // Zooming in or out is quicker than the slow pan that follows you along
  const wasOverview = useRef(overview);
  useEffect(() => {
    const ease = { duration: wasOverview.current !== overview ? 600 : 900, easing: Easing.out(Easing.cubic) };
    wasOverview.current = overview;
    tx.set(withTiming(left, ease));
    ty.set(withTiming(top, ease));
    sc.set(withTiming(s, ease));
  }, [left, top, s, overview, tx, ty, sc]);
  // Scaled from the image's top-left corner: a point p lands at p × scale + translation
  const pan = useAnimatedStyle(() => ({ transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: sc.get() }] }));
  // The walked line keeps its weight at any zoom
  const casing = useAnimatedProps(() => ({ strokeWidth: 9 / sc.get() }));
  const line = useAnimatedProps(() => ({ strokeWidth: 5 / sc.get() }));

  const points = useMemo(() => trace.map(([x, y]) => `${x * w},${y * h}`).join(' '), [trace, w, h]);
  const view = { tx, ty, sc };

  return (
    // Its own layer (never flattened away, zIndex 0), so the pins' zIndex only orders them among themselves:
    // flattened, a pin rode over the sheet and the top bar as you walked
    <View style={[StyleSheet.absoluteFill, styles.layer]} collapsable={false}>
      <Animated.View style={[styles.mapLayer, { width: w, height: h }, pan]}>
        <Image source={map.image} style={{ width: w, height: h }} accessibilityIgnoresInvertColors />
        {/* The walked part, solid over the faint route */}
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <AnimatedPolyline points={points} animatedProps={casing} stroke={colors.white} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <AnimatedPolyline points={points} animatedProps={line} stroke={colors.ink} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </Animated.View>
      {/* You and the pins ride on top at their own size, placed where the scaled map puts their spot */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <YouAreHere x={you.x * w} y={you.y * h} view={view} />
        {pins.map(p => (
          <Placed key={p.id} x={p.x * w} y={p.y * h} view={view} raised={p.id === activeId}>
            <PinMarker pin={p} x={DOT_X} y={DOT_Y} active={p.id === activeId} onPress={() => onPinPress(p.id)} />
          </Placed>
        ))}
      </View>
    </View>
  );
}

type MapView = { tx: SharedValue<number>; ty: SharedValue<number>; sc: SharedValue<number> };

/** A pin's box, moved so its spot sits where the (panned, scaled) map draws that spot. */
function Placed({ x, y, view, raised, children }: { x: number; y: number; view: MapView; raised: boolean; children: ReactNode }) {
  const { tx, ty, sc } = view;
  const at = useAnimatedStyle(() => ({ transform: [{ translateX: tx.get() + x * sc.get() - DOT_X }, { translateY: ty.get() + y * sc.get() - DOT_Y }] }));
  return (
    <Animated.View pointerEvents="box-none" style={[styles.placed, { zIndex: raised ? 2 : 1 }, at]}>
      {children}
    </Animated.View>
  );
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/* ---------- Overview ---------- */

// Frame height / width when it follows the route: the trail page's lower bound, and the old fixed 1.1 at most
const OVERVIEW_ASPECT = { min: 0.72, max: 1.1 };

/**
 * The whole survey at a glance, for the wrap-up: the map framed on the route and the pins, the walked
 * part in black. Still (no "you are here"); pins drop in as it appears and open on tap.
 */
/** Without `onPinPress` it's a picture: pins aren't buttons, and VoiceOver reads the list beside it instead.
 *  `spots`: the last survey's spots nobody re-checked (grey, under your pins, never tappable: the rows under
 *  the map carry them for VoiceOver). */
/** `height` left out: the frame takes the route's own shape (wide for an east–west route, up to 1.1× the width
 *  for one that runs north–south), like the trail page's map, so a wide route isn't floating in a tall box. */
export function RouteOverview({ trailId, trace, pins, spots = [], width, height: fixedHeight, onPinPress }: { trailId: string; trace: [number, number][]; pins: MapPin[]; spots?: MapPin[]; width: number; height?: number; onPinPress?: (id: string) => void }) {
  const map = sessionMap(trailId);
  // Frame the route and every pin, in units of the image's width, with room for the pin heads
  const xs = [...map.route.map(p => p[0]), ...pins.map(p => p.x)];
  const ys = [...map.route.map(p => p[1]), ...pins.map(p => p.y)].map(y => y * map.aspect);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const pad = 0.06;
  const height = fixedHeight ?? Math.round(width * clamp((y1 - y0 + 3 * pad) / (x1 - x0 + 2 * pad), OVERVIEW_ASPECT.min, OVERVIEW_ASPECT.max));
  // Image width in points: fit the frame, but never smaller than the box (no edges showing)
  const w = Math.max(Math.min(width / (x1 - x0 + 2 * pad), height / (y1 - y0 + 3 * pad)), width, height / map.aspect);
  const h = w * map.aspect;
  const left = clamp(width / 2 - (w * (x0 + x1)) / 2, width - w, 0);
  // A little low, so pin heads above the route aren't cut off
  const top = clamp(height / 2 - (w * (y0 + y1)) / 2 + (w * pad) / 2, height - h, 0);
  const points = trace.map(([x, y]) => `${x * w},${y * h}`).join(' ');

  return (
    <View
      style={[styles.overview, { width, height }]}
      pointerEvents={onPinPress ? 'auto' : 'none'}
      importantForAccessibility={onPinPress ? 'auto' : 'no-hide-descendants'}
      accessibilityElementsHidden={!onPinPress}>
      <View style={{ position: 'absolute', left, top, width: w, height: h }}>
        <Image source={map.image} style={{ width: w, height: h }} accessibilityIgnoresInvertColors />
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Polyline points={points} stroke={colors.white} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Polyline points={points} stroke={colors.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
        {spots.length ? (
          <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {spots.map(p => (
              <PinMarker key={p.id} pin={{ ...p, last: true }} x={p.x * w} y={p.y * h} active={false} onPress={() => {}} />
            ))}
          </View>
        ) : null}
        {pins.map(p => (
          <PinMarker key={p.id} pin={p} x={p.x * w} y={p.y * h} active={false} onPress={() => onPinPress?.(p.id)} />
        ))}
      </View>
    </View>
  );
}

/* ---------- You are here ---------- */

function YouAreHere({ x, y, view }: { x: number; y: number; view: MapView }) {
  const { tx, ty, sc } = view;
  const reduceMotion = useReducedMotion();
  const t = useSharedValue(0);
  const px = useSharedValue(x);
  const py = useSharedValue(y);
  useEffect(() => {
    if (!reduceMotion) t.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1, false));
  }, [t, reduceMotion]);
  // Glide between the once-a-second position updates
  useEffect(() => {
    px.set(withTiming(x, { duration: 1000, easing: Easing.linear }));
    py.set(withTiming(y, { duration: 1000, easing: Easing.linear }));
  }, [x, y, px, py]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: tx.get() + px.get() * sc.get() - 22 }, { translateY: ty.get() + py.get() * sc.get() - 22 }] }));
  const ring = useAnimatedStyle(() => ({ opacity: 0.3 * (1 - t.get()), transform: [{ scale: 1 + t.get() * 2.2 }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.here, move]} accessible accessibilityLabel="You are here">
      <Animated.View style={[styles.hereRing, ring]} />
      <View style={styles.hereDot} />
    </Animated.View>
  );
}

/* ---------- Pins ---------- */

// Map-app marker: at rest a round white head (black rim, black glyph) sitting right on the spot, so the
// route stays quiet. Tapped, the same head lifts off the spot and a solid triangle slides out under it,
// pointing down at a dot left on the exact spot, with a few points of air between.
const HEAD = 42; // head diameter, the same at rest and selected
const RIM = 1.5;
const M = 6; // room around the head for the shadow
const GAP = 7; // air between the triangle's tip and the dot
const DOT = 4; // dot radius, plus a white ring so it reads on the black route
const DOT_RING = 1.5;

/**
 * The pin's parts for a head of radius r drawn `margin` in from the box: the round head, a solid triangle
 * stuck under it pointing down, the two together, and where the triangle's tip lands.
 */
export function bubbleShape(r: number, margin: number) {
  const cx = margin + r;
  const cy = margin + r;
  const tipX = cx;
  const tipY = cy + r * 1.3;
  const half = r * 0.3; // half the triangle's base, tucked up inside the head so the rim covers the join
  const baseY = cy + r * 0.8;
  const f = (n: number) => n.toFixed(2);
  const head = `M${f(cx - r)} ${f(cy)}A${r} ${r} 0 1 1 ${f(cx + r)} ${f(cy)}A${r} ${r} 0 1 1 ${f(cx - r)} ${f(cy)}Z`;
  const tail = `M${f(cx - half)} ${f(baseY)}L${f(cx + half)} ${f(baseY)}L${f(tipX)} ${f(tipY)}Z`;
  return { head, tail, d: head + tail, cx, cy, tipX, tipY, width: 2 * (margin + r), height: tipY + margin };
}

const SHAPE = bubbleShape(HEAD / 2, M);
const BOX_W = SHAPE.width;
// The dot sits under the tip; its centre is the spot
const DOT_X = SHAPE.tipX;
const DOT_Y = SHAPE.tipY + GAP + DOT + DOT_RING;
const BOX_H = DOT_Y + HEAD / 2 + M;
const BUBBLE_H = SHAPE.height;
// At rest the head sits this far below where it floats when selected, centred on the spot
const REST_DY = DOT_Y - SHAPE.cy;

/**
 * Map marker. The glyph says what was pinned; a black "!" badge when it fails the guideline, a dashed rim
 * and mic while it still needs details. At rest a circle on the spot; selected, it lifts into the pin
 * (triangle and dot underneath) and bounces once. Arrives by dropping onto its spot.
 */
export function PinMarker({ pin, x, y, active, onPress }: { pin: MapPin; x: number; y: number; active: boolean; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const drop = useSharedValue(reduceMotion ? 0 : -72);
  const fade = useSharedValue(0);
  const squash = useSharedValue(1);
  const lift = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    fade.set(withTiming(1, { duration: 140 }));
    if (reduceMotion) return;
    drop.set(withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) }));
    squash.set(withDelay(270, withSequence(withTiming(0.78, { duration: 80 }), withSpring(1, spring.pop))));
  }, [drop, fade, squash, reduceMotion]);
  useEffect(() => {
    lift.set(reduceMotion ? (active ? 1 : 0) : withSpring(active ? 1 : 0, spring.pop));
  }, [active, lift, reduceMotion]);

  // Lands on the spot: squashes from the circle's bottom edge and springs back
  const body = useAnimatedStyle(() => ({
    opacity: fade.get(),
    transform: [{ translateY: drop.get() }, { scaleY: squash.get() }, { scaleX: 2 - squash.get() }],
  }));
  // Rest → selected: the head rises off the spot
  const bubble = useAnimatedStyle(() => ({ transform: [{ translateY: REST_DY * (1 - lift.get()) }] }));
  const selected = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, lift.get())) }));

  const last = pin.last;
  const hollow = !last && pin.needsDetails;
  const warn = !hollow && !last && pin.mark === 'warn';
  const glyph: IconName = hollow ? 'mic' : (pin.icon ?? 'pin');
  const label = pin.label ?? `Pin ${pin.n}${hollow ? ', needs details' : warn ? ', fails the guideline' : pin.mark === 'ok' ? ', meets the guideline' : ''}`;
  const ink = last ? colors.lastSurvey : colors.ink;

  return (
    <View style={[styles.pinWrap, { left: x - DOT_X, top: y - DOT_Y, zIndex: active ? 2 : 1 }]} pointerEvents="box-none">
      <Animated.View style={[styles.pinBody, body]} pointerEvents="box-none">
        {/* The exact spot, uncovered once the head lifts off it */}
        <Animated.View style={[styles.dot, last && { backgroundColor: ink }, selected]} />
        <Animated.View style={[styles.bubble, bubble]} pointerEvents="box-none">
          <Animated.View style={[StyleSheet.absoluteFill, selected]} pointerEvents="none">
            <Svg width={BOX_W} height={BUBBLE_H}>
              <Path d={SHAPE.tail} fill={ink} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />
            </Svg>
          </Animated.View>
          <Pressable
            onPress={onPress}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: active }}
            style={styles.headHit}>
            {/* Last survey's spot: filled grey with a white glyph, the inverse of your white pins */}
            <View style={[styles.head, hollow && styles.headHollow, last && styles.headLast]}>
              <Icon name={glyph} size={22} color={last ? colors.white : colors.ink} strokeWidth={2} optical />
            </View>
            {warn ? (
              <View style={styles.badge}>
                <Svg width={10} height={14} viewBox="0 0 8 12">
                  <Path d="M4 1.5v5.5" stroke={colors.white} strokeWidth={2.4} strokeLinecap="round" />
                  <Circle cx={4} cy={10} r={1.4} fill={colors.white} />
                </Svg>
              </View>
            ) : null}
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** The pin as a small, still speech bubble (head and triangle), for lists that mirror the map. */
export function PinBubble({ icon, hollow, size = 32 }: { icon: IconName; hollow?: boolean; size?: number }) {
  const s = useMemo(() => bubbleShape(size / 2, 1.5), [size]);
  return (
    <View style={{ width: s.width, height: s.height }}>
      <Svg width={s.width} height={s.height}>
        <Path d={s.tail} fill={colors.ink} stroke={colors.ink} strokeWidth={1} strokeLinejoin="round" />
        <Path d={s.head} fill={colors.white} stroke={colors.ink} strokeWidth={1.5} strokeDasharray={hollow ? '3 2.5' : undefined} />
      </Svg>
      <View style={[styles.miniGlyph, { top: s.cy - size / 2, width: s.width, height: size }]}>
        <Icon name={icon} size={Math.round(size * 0.52)} color={colors.ink} strokeWidth={1.9} optical />
      </View>
    </View>
  );
}

/** The last survey's spot as the map draws it, small: a grey disc with a white glyph. Leads its re-check row
 *  on Get ready, in the session's sheet and on the wrap-up, so the mark is learnt before the walk and
 *  recalled after it. */
export function SpotGlyph({ icon, size = 26 }: { icon: IconName; size?: number }) {
  return (
    <View style={[styles.spotGlyph, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon name={icon} size={Math.round(size * 0.58)} color={colors.white} strokeWidth={2.2} optical />
    </View>
  );
}

/** A spot's glyph: the pin kind that re-checks it (what your pin there would wear), else the condition's. */
export function spotIcon(key: string, fallback: IconName): IconName {
  const kind = PIN_KINDS.find(k => k.condition === key)?.key;
  return kind ? pinIcon(kind) : fallback;
}

const styles = StyleSheet.create({
  layer: { zIndex: 0 },
  mapLayer: { position: 'absolute', left: 0, top: 0, transformOrigin: 'left top' },
  placed: { position: 'absolute', left: 0, top: 0, width: BOX_W, height: BOX_H },
  spotGlyph: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lastSurvey },
  overview: { overflow: 'hidden', borderRadius: 16, backgroundColor: colors.pressed },
  here: { position: 'absolute', left: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hereRing: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: colors.navy },
  hereDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.navy,
    borderWidth: 3,
    borderColor: colors.white,
    ...shadow.pin,
  },

  pinWrap: { position: 'absolute', width: BOX_W, height: BOX_H },
  // Squash on landing from the resting circle's bottom edge
  pinBody: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, transformOrigin: `${DOT_X}px ${DOT_Y + HEAD / 2}px` },
  bubble: { position: 'absolute', left: 0, top: 0, width: BOX_W, height: BUBBLE_H },
  dot: {
    position: 'absolute',
    left: DOT_X - DOT - DOT_RING,
    top: DOT_Y - DOT - DOT_RING,
    width: 2 * (DOT + DOT_RING),
    height: 2 * (DOT + DOT_RING),
    borderRadius: DOT + DOT_RING,
    backgroundColor: colors.ink,
    borderWidth: DOT_RING,
    borderColor: colors.white,
  },
  headHit: { position: 'absolute', left: M, top: M, width: HEAD, height: HEAD },
  head: {
    width: HEAD,
    height: HEAD,
    borderRadius: HEAD / 2,
    borderWidth: RIM,
    borderColor: colors.ink,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.pin,
  },
  headHollow: { borderStyle: 'dashed' },
  headLast: { backgroundColor: colors.lastSurvey, borderColor: colors.white },
  miniGlyph: { position: 'absolute', left: 0, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    left: HEAD * 0.78,
    top: -HEAD * 0.08,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.pin,
  },
});
