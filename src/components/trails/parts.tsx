import { type ComponentRef, type ReactNode, type RefObject, useEffect } from 'react';
import { Alert, Image, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { Glass } from '@/components/glass';
import { CheckCircle, House, HouseFill } from '@/components/icons';
import type { Mark } from '@/data/trails';
import { photoSource, useAccount } from '@/state/account';
import { colors } from '@/theme';

/* ---------- Guideline mark ---------- */

/** Navy check when it meets the guideline. When it doesn't, the words beside it say how ("Narrower than
 *  36 in"), so there's no warning glyph to decode. */
export function GuidelineMark({ mark }: { mark: Mark }) {
  return mark === 'ok' ? (
    <View accessible accessibilityLabel="Meets guideline">
      <CheckCircle color={colors.navy} />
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
const FULL_W = TAB_W * 2 + PAD * 2;
/** Shared by the floating controls that grow or shrink (tab bar, filter capsule), so they move alike. */
export const DOCK_SPRING = { damping: 24, stiffness: 260, mass: 0.9 } as const;
const SELECT_SPRING = { damping: 22, stiffness: 280, mass: 0.8 } as const;

type Tab = 'home' | 'profile';

type TabBarProps = {
  current: Tab;
  onSelect: (tab: Tab) => void;
  /** A glass control on the right, e.g. the list's navy +. */
  accessory?: ReactNode;
  /** Android: the BlurTargetView wrapping the screen content, so the glass frosts it instead of showing a flat tint. */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
};

/**
 * Floating tab bar: Home and Profile in one glass pill with a selection that slides to the tab you tap
 * (its icon fills). It sits at the left, the same on every tab, so switching doesn't move it; the right is
 * left for the screen's own controls. Always open: a dock that shrinks away hides where things are.
 * Shared by the tabs layout, so the screen swaps at once while the selection slides.
 */
export function TabBar({ current, onSelect, accessory, blurTarget }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(current === 'home' ? 0 : TAB_W);
  const bottom = Math.max(insets.bottom - 1, 16);

  useEffect(() => {
    const to = current === 'home' ? 0 : TAB_W;
    x.set(reduceMotion ? to : withSpring(to, SELECT_SPRING));
  }, [current, reduceMotion, x]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const go = (tab: Tab) => {
    if (tab === current) return;
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    onSelect(tab);
  };

  return (
    <View pointerEvents="box-none" style={[styles.tabWrap, { bottom }]}>
      <Glass radius={TAB_BAR_HEIGHT / 2} interactive blurTarget={blurTarget} style={styles.tabs}>
        <View style={styles.tabRow}>
          <Animated.View style={[styles.pill, pill]} />
          <Pressable
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityLabel="Home"
            accessibilityState={{ selected: current === 'home' }}
            onPress={() => go('home')}>
            {current === 'home' ? <HouseFill /> : <House />}
          </Pressable>
          <Pressable
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityLabel="Profile"
            accessibilityState={{ selected: current === 'profile' }}
            onPress={() => go('profile')}>
            <Avatar on={current === 'profile'} />
          </Pressable>
        </View>
      </Glass>
      {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
    </View>
  );
}

/** Your photo, or a placeholder person until you add one in Edit profile. Fills in when its tab is selected. */
function Avatar({ on }: { on: boolean }) {
  const { photo } = useAccount().user;
  if (photo) return <Image source={photoSource(photo)} style={[styles.avatar, on && styles.avatarOn]} accessibilityIgnoresInvertColors />;
  return (
    <View style={[styles.avatar, { backgroundColor: on ? colors.stone : colors.avatar }]}>
      <Svg width={16} height={16} viewBox="0 0 16 16">
        <Circle cx={8} cy={5.5} r={3} fill={colors.white} />
        <Path d="M2.5 15c.6-3 2.8-4.75 5.5-4.75S12.9 12 13.5 15Z" fill={colors.white} />
      </Svg>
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
  tabs: { width: FULL_W, height: TAB_BAR_HEIGHT },
  tabRow: { flexDirection: 'row', padding: PAD, width: FULL_W },
  tab: { width: TAB_W, height: TAB_H, alignItems: 'center', justifyContent: 'center' },
  // A faint grey capsule (like iOS 26) reads on both Liquid Glass and the white frost fallback
  pill: { position: 'absolute', top: PAD, left: PAD, width: TAB_W, height: TAB_H, borderRadius: TAB_H / 2, backgroundColor: colors.wash },
  avatar: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.avatar, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarOn: { borderWidth: 2, borderColor: colors.stone },
});
