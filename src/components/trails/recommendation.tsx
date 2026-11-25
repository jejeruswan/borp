// The location nudge on the Trails list — not in Figma yet. Until you share a location (or pick a place)
// the list offers one, since "nearest" and the distances on every card depend on it.
// No panel, no title: one grey pill on the page ("Use my location", or "Turn on location" once it's been
// refused) and a quiet × to put it away. "◎ Berkeley ⌄" right above already says where distances are
// measured from, so the old "Distances are from Berkeley." line (in a lilac box, with a navy glyph and a navy
// button) only said it twice. VoiceOver still hears it.
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';

import { Close } from '@/components/icons';
import { Icon, LocateOff } from '@/components/trails/icons';
import { PillButton } from '@/components/ui';
import { useLocation } from '@/state/location';
import { colors } from '@/theme';

const pickLocation = () => router.push('/location');

// Dismissed reminders stay dismissed for the rest of the app session
let reminderDismissed = false;

/** Space the Trails header puts between its blocks; collapsed away with the reminder so nothing jumps. */
const HEADER_GAP = 16;
const CLOSE_SIZE = 18;
const CLOSE_TARGET = 48;

/**
 * Shown until there's a location to measure from. A nudge, not a gate: the list works without it
 * (distances fall back to Berkeley), so it can be dismissed. Picking a place lives in the "◎ Berkeley ⌄" pull-down above.
 */
export function LocationReminder() {
  const { origin, permission, locating, locateMe, openSettings } = useLocation();
  const [dismissed, setDismissed] = useState(reminderDismissed);
  const reduceMotion = useReducedMotion();
  const height = useSharedValue(0);
  const shown = useSharedValue(1);

  const collapse = useAnimatedStyle(() =>
    shown.value === 1
      ? {}
      : { height: height.value * shown.value, opacity: shown.value * shown.value, marginBottom: -HEADER_GAP * (1 - shown.value), overflow: 'hidden' },
  );

  if (dismissed) return null;

  const denied = permission === 'denied';
  const turnOn = async () => {
    if (locating) return;
    if ((await (denied ? openSettings() : locateMe())) === 'unavailable') pickLocation();
  };
  const dismiss = () => {
    reminderDismissed = true;
    if (reduceMotion) return setDismissed(true);
    shown.value = withTiming(0, { duration: 260, easing: Easing.out(Easing.cubic) }, done => done && runOnJS(setDismissed)(true));
  };

  const label = locating ? 'Finding you…' : denied ? 'Turn on location' : 'Use my location';
  // The glyph is the pill's: black like every inline action, crossed out while location is off
  const glyph = locating ? (
    <ActivityIndicator size="small" color={colors.ink} />
  ) : denied ? (
    <LocateOff size={18} color={colors.ink} knockout={colors.fill} />
  ) : (
    <Icon name="locate" size={18} color={colors.ink} strokeWidth={1.8} />
  );

  return (
    <Animated.View onLayout={e => (height.value = e.nativeEvent.layout.height)} style={[styles.reminder, collapse]}>
      <PillButton
        label={label}
        icon={glyph}
        onPress={turnOn}
        accessibilityLabel={`${label}. ${denied ? 'Location is off' : 'See trails near you'}: distances are from ${origin.label}`}
      />
      <Pressable
        onPress={dismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
        <Close size={CLOSE_SIZE} color={colors.tertiary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  // On the page like the pull-down words above it: the pill lines up with the cards' left edge, the × with their right
  reminder: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: CLOSE_TARGET, height: CLOSE_TARGET, marginRight: -(CLOSE_TARGET - CLOSE_SIZE) / 2, alignItems: 'center', justifyContent: 'center' },
});
