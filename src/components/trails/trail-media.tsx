// A trail's photos with its Apple Maps route in a small square in the corner. Swipe the photos (dots say
// where you are); tapping the square swaps the one showing with the route, so the route can fill the frame.
// Used by the list cards. Held, the photo darkens a step (the card's pressed state); the words under it don't fade.
// A short white pill in the photo's top-left corner, like Airbnb's badges ("Resurvey due"). The save heart sits top-right (the card adds it). Offline downloads aren't shown here: they only matter once you start a survey (Get ready).
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { trailPhotos } from '@/data/trail-photos';
import type { Trail } from '@/data/trails';
import { colors, overlay, shadow, trailColors } from '@/theme';
import { PhotoPager, type PhotoPagerState } from './photo-pager';
import { TrailSnapshot } from './trail-image';

const SWAP_MS = 320;

/** Swap state, held by whoever owns the accessibility for it (a card offers it as an action). */
export function useMediaSwap() {
  const [showMap, setShowMap] = useState(false);
  const reduceMotion = useReducedMotion();
  // 0 = photo large, map in the corner; 1 = swapped
  const swapped = useSharedValue(0);
  const toggle = () => {
    const next = !showMap;
    setShowMap(next);
    swapped.set(reduceMotion ? Number(next) : withTiming(Number(next), { duration: SWAP_MS, easing: Easing.out(Easing.cubic) }));
    if (Platform.OS !== 'web') Haptics.selectionAsync();
  };
  return { showMap, toggle, swapped, label: showMap ? 'Show photo' : 'Show route map' };
}

export type MediaSwap = ReturnType<typeof useMediaSwap>;

type Props = {
  trail: Trail;
  swap: MediaSwap;
  pager: PhotoPagerState;
  /** A tap on the photo (a card opens the trail). */
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  /** Side of the corner square. */
  inset?: number;
  /** Space from the frame's edges to the corner square and the labels. */
  edge?: number;
  /** False inside a card, where VoiceOver gets the swap as a card action instead. */
  insetAccessible?: boolean;
  /** A short white pill in the top-left corner, e.g. "Resurvey due". */
  tag?: string;
  /** The card is held: the photo darkens a step, the way a row fills (the words under it stay as they are). */
  pressed?: boolean;
  /** Told when the photo itself is held and let go (it's its own button, so the card can't see it). */
  onPressChange?: (pressed: boolean) => void;
};

export function TrailMedia({ trail, swap, pager, onPress, style, inset = 64, edge = 16, insetAccessible = true, tag, pressed = false, onPressChange }: Props) {
  const photos = trailPhotos(trail.id);
  const photo = photos[pager.index] ?? photos[0];
  const { swapped } = swap;

  // The large frame cross-fades; the corner square cross-fades the other way and dips in scale
  // halfway through, so it reads as the two trading places
  const largePhoto = useAnimatedStyle(() => ({ opacity: 1 - swapped.get() }));
  const largeMap = useAnimatedStyle(() => ({ opacity: swapped.get() }));
  const smallPhoto = useAnimatedStyle(() => ({ opacity: swapped.get() }));
  const smallMap = useAnimatedStyle(() => ({ opacity: 1 - swapped.get() }));
  const insetMotion = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.08 * Math.sin(swapped.get() * Math.PI) }] }));

  return (
    <View style={[styles.frame, style]}>
      {photo ? (
        <>
          <Animated.View style={[StyleSheet.absoluteFill, largeMap]}>
            <TrailSnapshot trail={trail} variant="card" />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, largePhoto]} pointerEvents={swap.showMap ? 'none' : 'auto'}>
            <PhotoPager photos={photos} pager={pager} enabled={!swap.showMap} onPressPhoto={onPress} photosAccessible={insetAccessible} onPressChange={onPressChange} />
          </Animated.View>

          {/* Over the photo, under the corner map: the controls on the photo stay as they are */}
          {pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.pressed]} /> : null}
          <Animated.View style={[styles.inset, { width: inset, height: inset, right: edge, bottom: edge, borderRadius: inset * 0.19 }, insetMotion]}>
            <Pressable
              onPress={swap.toggle}
              accessible={insetAccessible}
              accessibilityRole="button"
              accessibilityLabel={swap.label}
              style={({ pressed }) => [styles.insetClip, { borderRadius: inset * 0.19 - 2 }, pressed && styles.insetPressed]}>
              <Animated.View style={[StyleSheet.absoluteFill, smallMap]}>
                <TrailSnapshot trail={trail} variant="thumb" />
              </Animated.View>
              <Animated.View style={[StyleSheet.absoluteFill, smallPhoto]}>
                <Image source={photo.image} style={styles.fill} resizeMode="cover" accessibilityIgnoresInvertColors />
              </Animated.View>
            </Pressable>
          </Animated.View>
        </>
      ) : (
        // Trails added in the app have no photo yet: the route map fills the frame instead
        <>
          <TrailSnapshot trail={trail} variant="card" />
          {pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.pressed]} /> : null}
        </>
      )}
      {tag ? (
        // The card's own label says it for VoiceOver
        <View pointerEvents="none" style={[styles.label, { top: edge, left: edge }]}>
          <Text style={styles.labelText}>{tag}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: trailColors.mapLand },
  fill: { width: '100%', height: '100%' },
  // White keyline and a soft shadow keep the corner square readable on any photo. The shadow lives on
  // the outer view because iOS clips shadows on a view that also clips its content.
  inset: {
    position: 'absolute',
    backgroundColor: colors.white,
    padding: 2,
    ...shadow.raised,
  },
  insetClip: { flex: 1, overflow: 'hidden', backgroundColor: trailColors.mapLand },
  insetPressed: { opacity: 0.8 },
  pressed: { backgroundColor: overlay.pressed },
  // White to match the heart's outline and the map's keyline; the shadow keeps it apart from the light map
  label: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    ...shadow.raised,
  },
  labelText: { fontSize: 13, fontWeight: '600', color: colors.ink, letterSpacing: 0.1 },
});
