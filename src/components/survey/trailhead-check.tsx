// One trailhead check: its icon and name, a ? that opens a one-line how-to, the camera and mic beside it
// (black, like every inline action: navy on all eight read loud), the answers as chips (the last survey's
// shaded), then any photos and voice notes. A check the last survey flagged has a navy "Re-check" on its own
// line over the name. Recording, the mic widens into a red capsule with the live time, as in the session;
// the name stays. Used before the trail starts (src/app/survey/[id]/trailhead.tsx) and from the session,
// when you find out more on the way (trailhead-edit.tsx).
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { divider } from '@/components/list';
import { PhotoThumb, StopSquare, TapToRecord, VoiceNoteRow, takePhoto } from '@/components/survey/media';
import { Chips } from '@/components/survey/parts';
import { Icon } from '@/components/trails/icons';
import type { TrailheadQuestion } from '@/data/survey';
import type { Trail } from '@/data/trails';
import { type Evidence, formatElapsed } from '@/state/survey';
import { colors, spring } from '@/theme';

type QuestionProps = {
  q: TrailheadQuestion;
  trail: Trail;
  first: boolean;
  value?: string;
  onChange: (v: string | undefined) => void;
  media: Evidence;
  onMedia: (update: (e: Evidence) => Evidence) => void;
};

export function TrailheadCheck({ q, trail, first, value, onChange, media, onMedia }: QuestionProps) {
  const [help, setHelp] = useState(false);
  const [rec, setRec] = useState({ recording: false, ms: 0 });
  const reduceMotion = useReducedMotion();
  const layout = reduceMotion ? undefined : LinearTransition.springify(spring.glide.duration).dampingRatio(spring.glide.dampingRatio);
  const last = trail.trailhead?.[q.key];
  const recheck = last?.mark === 'warn';
  const name = q.label.toLowerCase();

  const addPhoto = async () => {
    const uri = await takePhoto();
    if (uri) onMedia(e => ({ ...e, photos: [...e.photos, uri] }));
  };

  return (
    <View style={[styles.question, first ? styles.firstQuestion : divider]}>
      {recheck ? (
        // Its own line over the name, so the icon, name and buttons stay on one line
        <Text style={styles.eyebrow} accessibilityLabel="Re-check from last survey">
          Re-check
        </Text>
      ) : null}
      <View style={styles.head}>
        <Icon name={q.key} size={22} color={colors.ink} strokeWidth={1.7} />
        <View style={styles.labelRow}>
          <Text style={styles.label} numberOfLines={1} accessibilityRole="header">
            {q.label}
          </Text>
          <Pressable
            onPress={() => setHelp(h => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={`How to tell, ${name}`}
            accessibilityState={{ expanded: help }}
            style={({ pressed }) => pressed && styles.pressed}>
            <Icon name="help" size={19} color={help ? colors.navy : colors.tertiary} strokeWidth={1.8} />
          </Pressable>
        </View>
        <Animated.View layout={layout}>
          <Pressable
            onPress={addPhoto}
            hitSlop={2}
            accessibilityRole="button"
            accessibilityLabel={`Add a photo of the ${name}`}
            style={({ pressed }) => [styles.capture, pressed && styles.capturePressed]}>
            <Icon name="camera" size={20} color={colors.ink} strokeWidth={1.8} />
          </Pressable>
        </Animated.View>
        {/* Recording, the mic itself says so, like the session's: it widens into a red capsule with the stop
            square and the live time, and the check's name stays put */}
        <Animated.View layout={layout}>
          <TapToRecord
            label={`Voice note about the ${name}`}
            onNote={note => onMedia(e => ({ ...e, voice: [...e.voice, note] }))}
            onStateChange={setRec}
            style={({ pressed }) => [styles.capture, pressed && styles.capturePressed, rec.recording && styles.captureRecording]}>
            {({ recording, ms }) =>
              recording ? (
                <>
                  <StopSquare size={12} />
                  <Text style={styles.recTime}>{formatElapsed(ms)}</Text>
                </>
              ) : (
                <Icon name="mic" size={20} color={colors.ink} strokeWidth={1.8} />
              )
            }
          </TapToRecord>
        </Animated.View>
      </View>

      {help ? (
        <Animated.Text entering={FadeIn.duration(200)} style={styles.help}>
          {q.howTo}
        </Animated.Text>
      ) : null}

      <Chips
        options={q.options}
        value={value}
        onChange={onChange}
        label={q.question}
        clearable
        previous={last?.answer}
      />

      {media.photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs} style={styles.thumbsRow}>
          {media.photos.map(uri => (
            <PhotoThumb key={uri} uri={uri} onRemove={() => onMedia(e => ({ ...e, photos: e.photos.filter(p => p !== uri) }))} />
          ))}
        </ScrollView>
      ) : null}
      {media.voice.length ? (
        <View style={styles.notes}>
          {media.voice.map((v, i) => (
            <VoiceNoteRow key={v.uri} note={v} index={i} onRemove={() => onMedia(e => ({ ...e, voice: e.voice.filter(x => x.uri !== v.uri) }))} />
          ))}
        </View>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  question: { gap: 16, paddingVertical: 24 },
  // The screen's own gap spaces the first check from the title
  firstQuestion: { paddingTop: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pressed: { opacity: 0.6 },
  // Lines up with the name (icon 22 + gap 14), 4 above it
  eyebrow: { fontSize: 13, fontWeight: '500', color: colors.navy, marginLeft: 36, marginBottom: -12 },
  labelRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, height: 22 },
  label: { flexShrink: 1, fontSize: 17, fontWeight: '600', color: colors.ink },
  // 44pt targets that don't add height: the head is as tall as the name, so the chips sit 16 under it
  capture: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginLeft: -8, marginVertical: -11 },
  capturePressed: { backgroundColor: colors.fill },
  // Min width keeps 0:0x → 1:00 from nudging it
  captureRecording: { width: 'auto', minWidth: 88, flexDirection: 'row', gap: 8, paddingHorizontal: 16, backgroundColor: colors.recording },
  recTime: { fontSize: 15, fontWeight: '600', color: colors.white, fontVariant: ['tabular-nums'] },
  // Room for the thumbnails' remove badges, which sit outside the photo
  thumbsRow: { marginTop: -6, marginHorizontal: -6 },
  thumbs: { gap: 12, padding: 6 },
  notes: { gap: 8 },
  // 16 under the name, clear of the recording capsule's 44pt height
  help: { fontSize: 15, lineHeight: 21, color: colors.secondary },
});
