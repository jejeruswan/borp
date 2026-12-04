import { type ComponentRef, type ReactNode, type RefObject, useEffect } from 'react';
import { Alert, Image, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { Glass } from '@/components/glass';
import { House, HouseFill } from '@/components/icons';
import { Icon } from '@/components/trails/icons';
import type { Mark } from '@/data/trails';
import { initials, photoSource, useAccount } from '@/state/account';
import { colors } from '@/theme';

/* ---------- Guideline mark ---------- */

/** A navy stroke check when it meets the guideline, drawn like the app's other line icons and sized to
 *  15pt text (not a filled disc, which read as a badge from somewhere else). When it doesn't, the words
 *  beside it say how ("Narrower than 36 in"), so there's no warning glyph to decode. */
export function GuidelineMark({ mark, size = 18 }: { mark: Mark; size?: number }) {
  return mark === 'ok' ? (
    <View accessible accessibilityLabel="Passes the guideline">
      <Icon name="check" size={size} color={colors.navy} strokeWidth={2.4} />
    </View>
  ) : null;
}

/* ---------- Round floating button: glass, 44pt ---------- */

export function RoundButton({ onPress, label, children, style }: { onPress: () => void; label: string; children: ReactNode; style?: ViewStyle }) {
  return (
    <Glass radius={22} interactive style={[styles.round, style]}>
      <Pressable
        onPress={onPress}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={label}
        // Fade the icon, not the glass: opacity below 1 stops Liquid Glass rendering
        style={({ pressed }) => [styles.roundHit, pressed && { opacity: 0.6 }]}>
        {children}
      </Pressable>
    </Glass>
  );
}

/* ---------- Not-yet-designed screens ---------- */

export function comingSoon(what: string) {
  const msg = `${what} is the next screen we’ll design.`;
  if (Platform.OS === 'web') return console.info(msg);
  Alert.alert('Coming next', msg);
}

/* ---------- Floating tab bar (Figma: Home Nav Bar) ---------- */

export const TAB_BAR_HEIGHT = 54;
/** Side inset of the floating bar. */
export const DOCK_INSET = 20;

/** Space to leave under scrolling content so the last item clears the floating tab bar. */
export const tabBarClearance = (bottomInset: number) => TAB_BAR_HEIGHT + Math.max(bottomInset - 1, 16) + 16;

const PAD = 4;
const TAB_W = 64;
const TAB_H = TAB_BAR_HEIGHT - PAD * 2;
/** Shared by the floating controls that grow or shrink (tab bar, filter capsule), so they move alike. */
export const DOCK_SPRING = { damping: 24, stiffness: 260, mass: 0.9 } as const;
const SELECT_SPRING = { damping: 22, stiffness: 280, mass: 0.8 } as const;

export type Tab = 'home' | 'review' | 'profile';

type TabBarProps = {
  /** Home and Profile for everyone; Review in the middle for BORP's admins. */
  tabs?: Tab[];
  current: Tab;
  onSelect: (tab: Tab) => void;
  /** A glass control on the right, e.g. the list's navy +. */
  accessory?: ReactNode;
  /** Android: the BlurTargetView wrapping the screen content, so the glass frosts it instead of showing a flat tint. */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
};

/**
 * Floating tab bar: Home and Profile (and Review for BORP) in one glass pill with a selection that slides to the tab you tap
 * (its icon fills). It sits at the left, the same on every tab, so switching doesn't move it; the right is
 * left for the screen's own controls. Always open: a dock that shrinks away hides where things are.
 * Shared by the tabs layout, so the screen swaps at once while the selection slides.
 */
export function TabBar({ tabs = ['home', 'profile'], current, onSelect, accessory, blurTarget }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const at = Math.max(0, tabs.indexOf(current)) * TAB_W;
  const x = useSharedValue(at);
  const bottom = Math.max(insets.bottom - 1, 16);
  const fullW = TAB_W * tabs.length + PAD * 2;

  useEffect(() => {
    x.set(reduceMotion ? at : withSpring(at, SELECT_SPRING));
  }, [at, reduceMotion, x]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const go = (tab: Tab) => {
    if (tab === current) return;
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    onSelect(tab);
  };

  return (
    <View pointerEvents="box-none" style={[styles.tabWrap, { bottom }]}>
      <Glass radius={TAB_BAR_HEIGHT / 2} interactive blurTarget={blurTarget} style={[styles.tabs, { width: fullW }]}>
        <View style={[styles.tabRow, { width: fullW }]}>
          <Animated.View style={[styles.pill, pill]} />
          {tabs.map(tab => (
            <Pressable
              key={tab}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityLabel={TAB_LABEL[tab]}
              accessibilityState={{ selected: current === tab }}
              onPress={() => go(tab)}>
              {tab === 'home' ? current === tab ? <HouseFill /> : <House /> : tab === 'review' ? <Tray on={current === tab} /> : <Avatar on={current === tab} />}
            </Pressable>
          ))}
        </View>
      </Glass>
      {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
    </View>
  );
}

const TAB_LABEL: Record<Tab, string> = { home: 'Home', review: 'Review', profile: 'Profile' };

/** BORP's review tab: an inbox tray, filled when selected like the house. */
function Tray({ on }: { on: boolean }) {
  const body = 'M3.5 13.5 6 5.25c.1-.45.5-.75.96-.75h10.08c.46 0 .86.3.96.75l2.5 8.25v5.25c0 .41-.34.75-.75.75H4.25a.75.75 0 0 1-.75-.75z';
  const slot = 'M3.5 13.5h4.75l1.25 2.5h5l1.25-2.5h4.75';
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d={body} fill={on ? colors.stone : 'none'} stroke={colors.stone} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d={slot} stroke={on ? colors.white : colors.stone} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Your photo, or your first initial on the profile's grey disc (always grey: a placeholder, not an accent).
 *  Selected, it gets the dark ring a photo gets. */
function Avatar({ on }: { on: boolean }) {
  const { photo, name } = useAccount().user;
  if (photo) return <Image source={photoSource(photo)} style={[styles.avatar, on && styles.avatarOn]} accessibilityIgnoresInvertColors />;
  return (
    <View style={[styles.avatar, styles.avatarEmpty, on && styles.avatarOn]}>
      <Text style={styles.avatarInitial} allowFontScaling={false}>
        {initials(name).slice(0, 1) || '?'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  round: { position: 'absolute' },
  roundHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },

  // The tabs are centred, in reach of either thumb and in the same spot on every tab; the accessory (the +)
  // sits apart at the right, so it reads as an action rather than a third tab
  tabWrap: { position: 'absolute', left: DOCK_INSET, right: DOCK_INSET, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  accessory: { position: 'absolute', right: 0 },
  // Fill, blur and shadow come from <Glass>
  tabs: { height: TAB_BAR_HEIGHT },
  tabRow: { flexDirection: 'row', padding: PAD },
  tab: { width: TAB_W, height: TAB_H, alignItems: 'center', justifyContent: 'center' },
  // A faint grey capsule (like iOS 26) reads on both Liquid Glass and the white frost fallback
  pill: { position: 'absolute', top: PAD, left: PAD, width: TAB_W, height: TAB_H, borderRadius: TAB_H / 2, backgroundColor: colors.wash },
  avatar: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarEmpty: { backgroundColor: colors.pressed },
  avatarInitial: { fontSize: 12, fontWeight: '600', color: colors.secondary },
  avatarOn: { borderWidth: 2, borderColor: colors.stone },
});
