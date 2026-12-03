// A trail in the list, like an Airbnb card: swipeable photos with the route map in its corner, a save heart, and a
// white pill ("Resurvey due", like Airbnb's "Guest favourite") when the trail needs a survey; up-to-date
// trails have none, so the ones that need you stand out. Then three short lines: name, where it is and how far
// away ("14 mi away", so it can't be mistaken for the length), and the trip (length, about how long at your
// pace, surface: known even before a survey). What a surveyor picks a trail by; the access numbers and the
// last survey's month wait on the trail page. Held, the photo darkens a step (like a pressed row's fill, Airbnb's
// card); the words don't fade.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { trailPhotos } from '@/data/trail-photos';
import { STATUS_LABEL, type Trail } from '@/data/trails';
import { useAccount } from '@/state/account';
import type { Distance } from '@/state/location';
import { colors } from '@/theme';
import { trailTime } from './access';
import { usePhotoPager } from './photo-pager';
import { PhotoHeart, useSave } from './save-heart';
import { needsSurvey } from './status';
import { TrailMedia, useMediaSwap } from './trail-media';

type Props = {
  trail: Trail;
  distance: Distance;
  onPress: () => void;
};

export function TrailCard({ trail, distance, onPress }: Props) {
  const swap = useMediaSwap();
  const photos = trailPhotos(trail.id);
  const hasPhoto = photos.length > 0;
  const pager = usePhotoPager(photos.length);
  // VoiceOver can't swipe the photos inside the card, so they're actions too, like saving and the swap
  const photoActions =
    photos.length > 1 && !swap.showMap
      ? [...(pager.index < photos.length - 1 ? [{ name: 'next', label: 'Next photo' }] : []), ...(pager.index > 0 ? [{ name: 'previous', label: 'Previous photo' }] : [])]
      : [];
  const save = useSave(trail.id, trail.name);
  const { mobility } = useAccount();
  const status = trail.isNew ? `New · ${STATUS_LABEL[trail.status]}` : STATUS_LABEL[trail.status];
  const tag = needsSurvey(trail.status) ? status : undefined;
  const time = trailTime(trail, mobility);
  // Held anywhere (photo or words), the photo darkens like a pressed row; the words stay readable
  const [pressed, setPressed] = useState(false);
  const away = distance.short === 'Here' ? 'Here' : `${distance.short} away`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${save.on ? 'Saved. ' : ''}${trail.name}, ${trail.park}, ${distance.long}. ${trail.miles} mile trail, about ${time}, ${trail.surface}. ${status}${trail.last ? `, surveyed ${trail.last}` : ''}`}
      // VoiceOver can't reach a button inside a button, so saving and the swap are actions on the card
      accessibilityActions={[{ name: 'save', label: save.on ? 'Remove from saved' : 'Save' }, ...(hasPhoto ? [{ name: 'swap', label: swap.label }] : []), ...photoActions]}
      onAccessibilityAction={e => {
        const action = e.nativeEvent.actionName;
        if (action === 'save') save.toggle();
        else if (action === 'swap') swap.toggle();
        else if (action === 'next') pager.go(pager.index + 1);
        else if (action === 'previous') pager.go(pager.index - 1);
      }}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={styles.card}>
      <View>
        <TrailMedia trail={trail} swap={swap} pager={pager} onPress={onPress} style={styles.media} insetAccessible={false} tag={tag} pressed={pressed} onPressChange={setPressed} />
        <PhotoHeart save={save} accessible={false} style={styles.heart} />
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {trail.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {trail.park} · {away}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {trail.miles} mi · {time} · {trail.surface}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  media: { aspectRatio: 1.6, borderRadius: 16 },
  // The hit area's padding puts the heart itself 16pt in from the corner, like the tag and the map, and level with the tag
  heart: { top: 12, right: 6 },
  text: { gap: 2 },
  name: { fontSize: 17, lineHeight: 22, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 15, lineHeight: 20, color: colors.secondary },
});
