// A saved trail as an Airbnb wishlist card: square photo with the bare heart to unsave, name, how far.
// Swiped through on the profile, two across on the Saved page. Unsaving it lets the rest slide over.
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';

import { PhotoHeart, useSave } from '@/components/trails/save-heart';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { TRAIL_PHOTOS } from '@/data/trail-photos';
import { useLocation } from '@/state/location';
import { useTrails } from '@/state/trails';
import { colors, spring, trailColors } from '@/theme';

export function SavedCard({ trailId, width }: { trailId: string; width: number }) {
  const trail = useTrails().getTrail(trailId);
  const { distanceTo } = useLocation();
  const save = useSave(trailId, trail?.name ?? 'trail');
  if (!trail) return null;
  const photo = TRAIL_PHOTOS[trail.id]?.image;
  const d = distanceTo(trail);
  const away = d.short === 'Here' ? 'Here' : `${d.short} away`;
  return (
    <Animated.View layout={LinearTransition.springify(spring.glide.duration).dampingRatio(spring.glide.dampingRatio)} exiting={FadeOut.duration(180)} style={{ width }}>
      <Pressable
        onPress={() => router.push({ pathname: '/trail/[id]', params: { id: trail.id } })}
        accessibilityRole="button"
        accessibilityLabel={`${trail.name}, ${trail.park}, ${trail.miles} mile trail, ${away}`}
        accessibilityActions={[{ name: 'unsave', label: save.label }]}
        onAccessibilityAction={save.toggle}
        style={({ pressed }) => pressed && styles.pressed}>
        <View style={[styles.photo, { width, height: width }]}>
          {photo ? <Image source={photo} style={styles.fill} accessibilityIgnoresInvertColors /> : <TrailSnapshot trail={trail} variant="thumb" />}
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {trail.name}
        </Text>
        {/* The park is often too long for a card; the trail page has it */}
        <Text style={styles.meta} numberOfLines={1}>
          {trail.miles} mi trail · {away}
        </Text>
      </Pressable>
      <PhotoHeart save={save} accessible={false} style={styles.heart} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  pressed: { opacity: 0.85 },
  photo: { borderRadius: 16, overflow: 'hidden', backgroundColor: trailColors.mapLand, marginBottom: 10 },
  name: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 15, lineHeight: 20, color: colors.secondary, marginTop: 2 },
  heart: { top: 6, right: 6 },
});
