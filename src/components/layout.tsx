// Screen chrome shared by every page after sign-up: the round back button, the frosted title bar that slides
// down once the page's title scrolls away, and the frosted bottom bar that holds the main action.
import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, Text, type ViewStyle } from 'react-native';
import Animated, { Extrapolation, type SharedValue, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Frost } from '@/components/glass';
import { CaretLeft } from '@/components/icons';
import { RoundButton } from '@/components/trails/parts';
import { GUTTER, colors, layout, type } from '@/theme';

/** Top of a 44pt round button in the bar, centred in it below the status bar. */
export const barButtonTop = (insetTop: number) => insetTop + (layout.barHeight - 44) / 2;

/** Round glass back button, top left. */
export function BackButton({ onPress = () => router.back() }: { onPress?: () => void }) {
  const { top } = useSafeAreaInsets();
  return (
    <RoundButton label="Back" onPress={onPress} style={{ top: barButtonTop(top), left: 16 }}>
      <CaretLeft />
    </RoundButton>
  );
}

type TitleBarProps = {
  title: string;
  /** The page's scroll offset. */
  y: SharedValue<number>;
  /** Scroll offsets where the bar starts sliding in and where it's all the way down. */
  from: number;
  to: number;
  /** A hairline under the bar, for pages whose content runs right up under it. */
  hairline?: boolean;
};

/** The page's title in a frosted bar, sliding down once the big title scrolls under the status bar. Slides,
 *  never fades: a fading blur renders badly on iOS. */
export function TitleBar({ title, y, from, to, hairline }: TitleBarProps) {
  const { top } = useSafeAreaInsets();
  const height = top + layout.barHeight;
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(y.get(), [from, to], [-height, 0], Extrapolation.CLAMP) }],
  }));
  return (
    <Animated.View style={[styles.bar, { height }, slide]} pointerEvents="none">
      <Frost style={[StyleSheet.absoluteFill, styles.barFrost, hairline && styles.barHairline, { paddingTop: top }]}>
        <Text style={type.barTitle} numberOfLines={1}>
          {title}
        </Text>
      </Frost>
    </Animated.View>
  );
}

/** The screen's main action, pinned to the bottom in thumb reach on a frosted bar the page reads through. */
export function BottomBar({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return <Frost style={[styles.bottomBar, { paddingBottom: Math.max(bottom, 16) }, style]}>{children}</Frost>;
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  barFrost: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 72 },
  barHairline: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 12,
    paddingHorizontal: GUTTER,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
});
