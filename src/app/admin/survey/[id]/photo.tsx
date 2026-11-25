// Blurring a survey photo before it's published — BORP's side, not in Figma yet. Full screen on black, like
// Photos' editor. Tap a face (or a licence plate) and a round blur lands there; tap a blur to take it away.
// One line says so at the top, since nothing on the photo itself would. Below: Undo, and "Leave out" for a
// photo that shouldn't be published at all. Cancel (×) drops the changes; Done keeps them.
import { type ComponentRef, useRef, useState } from 'react';
import { type GestureResponderEvent, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { BlurredPhoto, PHOTO_ASPECT } from '@/components/admin/blurred-photo';
import { useFix } from '@/components/admin/parts';
import { Icon } from '@/components/trails/icons';
import { type Blur, useSurvey } from '@/state/survey';
import { colors, overlay } from '@/theme';

/** A blur's radius as a share of the photo's width: about a face at arm's length. */
const R = 0.08;

export default function PhotoBlurScreen() {
  // The param isn't called `key`: the router keeps that name for itself
  const { id, photo: key } = useLocalSearchParams<{ id: string; photo: string }>();
  const sub = useSurvey().allSubmissions.find(s => s.id === id);
  const { fix, setFix } = useFix(sub);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cut = key.lastIndexOf('@');
  const pin = fix?.pins.find(p => p.id === key.slice(0, cut));
  const photo = pin?.photos[Number(key.slice(cut + 1))];
  const [blurs, setBlurs] = useState<Blur[]>(fix?.blurs[key] ?? []);
  const [hidden, setHidden] = useState(fix?.hidden.includes(key) ?? false);
  // Where the photo sits on screen, so a tap's page position becomes a spot on the photo (a touch's
  // locationX is relative to whatever view it landed on, which isn't always the photo)
  const frame = useRef<ComponentRef<typeof View>>(null);
  const origin = useRef({ x: 0, y: 0 });

  if (!fix || photo === undefined) return null;
  const height = width / PHOTO_ASPECT;

  // On a blur: take it away. Anywhere else: blur there
  const tap = (e: GestureResponderEvent) => {
    const x = (e.nativeEvent.pageX - origin.current.x) / width;
    const y = (e.nativeEvent.pageY - origin.current.y) / height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    const hit = blurs.findIndex(b => Math.hypot((b.x - x) * width, (b.y - y) * height) <= b.r * width);
    Haptics.selectionAsync();
    setBlurs(list => (hit >= 0 ? list.filter((_, i) => i !== hit) : [...list, { x, y, r: R }]));
  };

  const done = () => {
    setFix(f => ({ ...f, blurs: { ...f.blurs, [key]: blurs }, hidden: hidden ? [...new Set([...f.hidden, key])] : f.hidden.filter(k => k !== key) }));
    router.back();
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Cancel" style={styles.close}>
          <Icon name="x" size={20} color={colors.white} strokeWidth={2.2} />
        </Pressable>
        <Text style={styles.hint}>{hidden ? 'Won’t be published' : 'Tap a face to blur it'}</Text>
        <Pressable onPress={done} hitSlop={8} accessibilityRole="button" style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>

      <View style={styles.middle}>
        <Pressable
          ref={frame}
          onLayout={() => frame.current?.measureInWindow((x, y) => (origin.current = { x, y }))}
          onPress={tap}
          disabled={hidden}
          accessibilityLabel={`Photo, ${blurs.length ? `${blurs.length} ${blurs.length === 1 ? 'spot' : 'spots'} blurred` : 'nothing blurred'}`}
          accessibilityHint="Tap where a face is to blur it">
          <BlurredPhoto photo={photo} blurs={blurs} hidden={hidden} width={width} radius={0}>
            {blurs.map((b, i) => (
              // A thin ring so you can see where each blur is, and tap it to take it away
              <View key={i} pointerEvents="none" style={[styles.ring, { left: b.x * width - b.r * width, top: b.y * height - b.r * width, width: b.r * width * 2, height: b.r * width * 2, borderRadius: b.r * width }]} />
            ))}
          </BlurredPhoto>
        </Pressable>
      </View>

      <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <Pressable
          onPress={() => setBlurs(list => list.slice(0, -1))}
          disabled={!blurs.length || hidden}
          accessibilityRole="button"
          accessibilityState={{ disabled: !blurs.length || hidden }}
          style={({ pressed }) => [styles.tool, (!blurs.length || hidden) && styles.toolOff, pressed && styles.pressed]}>
          <Icon name="history" size={20} color={colors.white} strokeWidth={1.9} />
          <Text style={styles.toolText}>Undo</Text>
        </Pressable>
        <Pressable
          onPress={() => setHidden(h => !h)}
          accessibilityRole="switch"
          accessibilityState={{ checked: hidden }}
          accessibilityLabel="Leave out of the published survey"
          style={({ pressed }) => [styles.tool, hidden && styles.toolOn, pressed && styles.pressed]}>
          <Icon name="eye" size={20} color={hidden ? colors.ink : colors.white} strokeWidth={1.9} />
          <Text style={[styles.toolText, hidden && styles.toolTextOn]}>{hidden ? 'Left out' : 'Leave out'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: overlay.fillOnDark },
  hint: { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.white },
  done: { height: 44, paddingHorizontal: 16, borderRadius: 22, justifyContent: 'center', backgroundColor: colors.white },
  doneText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  middle: { flex: 1, justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 1.5, borderColor: overlay.textOnDark },
  bottom: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingTop: 12 },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 20, borderRadius: 24, backgroundColor: overlay.fillOnDark },
  toolOn: { backgroundColor: colors.white },
  toolOff: { opacity: 0.4 },
  toolText: { fontSize: 15, fontWeight: '600', color: colors.white },
  toolTextOn: { color: colors.ink },
  pressed: { opacity: 0.6 },
});
