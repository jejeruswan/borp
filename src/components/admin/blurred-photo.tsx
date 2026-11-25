// A survey photo with the spots BORP blurred (faces, licence plates) drawn over it. Each blur is the same
// photo, heavily blurred, seen through a round hole at that spot, so it stays put at any size. Photos are
// always framed 4:3 here so a blur lands on the same face in the thumbnail, the review and the editor.
import type { ReactNode } from 'react';
import { Image, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { Blur, Photo } from '@/state/survey';
import { colors, overlay } from '@/theme';

export const PHOTO_ASPECT = 4 / 3;

export const photoSrc = (p: Photo) => (typeof p === 'string' ? { uri: p } : p);

type Props = {
  photo: Photo;
  blurs?: Blur[];
  width: number;
  /** Left out of what gets published: faded, and says so. */
  hidden?: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export function BlurredPhoto({ photo, blurs = [], width, hidden, radius = 12, style, children }: Props) {
  const height = Math.round(width / PHOTO_ASPECT);
  const source = photoSrc(photo);
  // Strong enough that a face can't be made out, at any size the photo is shown
  const strength = Math.max(6, Math.round(width * 0.05));
  return (
    <View style={[{ width, height, borderRadius: radius }, styles.frame, style]}>
      <Image source={source} style={{ width, height }} resizeMode="cover" accessibilityIgnoresInvertColors />
      {blurs.map((b, i) => {
        const r = b.r * width;
        const left = b.x * width - r;
        const top = b.y * height - r;
        return (
          <View key={i} pointerEvents="none" style={[styles.hole, { left, top, width: r * 2, height: r * 2, borderRadius: r }]}>
            <Image source={source} blurRadius={strength} style={{ position: 'absolute', left: -left, top: -top, width, height }} resizeMode="cover" />
          </View>
        );
      })}
      {hidden ? (
        <View style={[StyleSheet.absoluteFill, styles.veil]} pointerEvents="none">
          <Text style={[styles.hiddenText, width < 120 && styles.hiddenSmall]}>Left out</Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: colors.fill },
  hole: { position: 'absolute', overflow: 'hidden' },
  veil: { backgroundColor: overlay.veil, alignItems: 'center', justifyContent: 'center' },
  hiddenText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  hiddenSmall: { fontSize: 11 },
});
