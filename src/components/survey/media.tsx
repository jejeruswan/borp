// Real photos and voice notes for pins: the system camera (expo-image-picker) and the mic (expo-audio).
// Both work in Expo Go. Files stay in the app's cache here; the real app would move them into app storage
// so they survive until the survey uploads.
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Alert, Image, Linking, Pressable, type PressableProps, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import {
  RecordingPresets,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';

import { XSmall } from '@/components/icons';
import { Icon } from '@/components/trails/icons';
import { type Photo, formatElapsed, type VoiceNote } from '@/state/survey';
import { colors } from '@/theme';

/** Anything shorter is treated as a slip of the thumb, not a note. */
const MIN_NOTE_MS = 700;

/* ---------- Photos ---------- */

function openSettings(title: string, message: string) {
  Alert.alert(title, message, [
    { text: 'Not now', style: 'cancel' },
    { text: 'Open Settings', onPress: () => Linking.openSettings() },
  ]);
}

/** Opens the camera; falls back to the photo library where there's no camera (simulator, web). */
export async function takePhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    openSettings('Camera is off', 'Allow camera access in Settings to add photos to your survey.');
    return null;
  }
  try {
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: 'images', quality: 0.6 });
    return res.canceled ? null : res.assets[0].uri;
  } catch {
    return pickPhoto();
  }
}

export async function pickPhoto(): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: 'images', quality: 0.6 });
  return res.canceled ? null : res.assets[0].uri;
}

export function PhotoThumb({ uri, size = 64, onRemove }: { uri: Photo; size?: number; onRemove?: () => void }) {
  return (
    <View style={{ width: size, height: size }}>
      <Image source={typeof uri === 'string' ? { uri } : uri} style={[styles.thumb, { width: size, height: size }]} accessibilityLabel="Photo" accessibilityIgnoresInvertColors />
      {onRemove ? (
        <Pressable onPress={onRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel="Remove photo" style={styles.thumbRemove}>
          <XSmall size={12} color={colors.white} />
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Recording ---------- */

type RecordingState = { recording: boolean; ms: number };

/**
 * Tap to record, tap again to save. Wraps any button: `children` gets the live state so the button can
 * show "0:04" and a stop square. Holding was hard with gloves or an unsteady hand, and a slip of the thumb
 * cut the note short. Saves through `onNote`; leaving the screen mid-note saves it too.
 */
export function TapToRecord({
  onNote,
  onStateChange,
  label,
  style,
  children,
}: {
  onNote: (note: VoiceNote) => void;
  /** For showing a recording banner elsewhere on screen. */
  onStateChange?: (s: RecordingState) => void;
  label: string;
  style?: PressableProps['style'];
  children: (s: RecordingState) => ReactNode;
}) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const status = useAudioRecorderState(recorder, 200);
  const starting = useRef<Promise<boolean> | null>(null);
  const startedAt = useRef(0);
  const [on, setOn] = useState(false);
  const recording = on && status.isRecording;
  const ms = recording ? status.durationMillis : 0;

  useEffect(() => {
    onStateChange?.({ recording, ms });
  }, [recording, ms, onStateChange]);

  async function start() {
    let perm = await getRecordingPermissionsAsync();
    if (!perm.granted) {
      if (!perm.canAskAgain) {
        openSettings('Microphone is off', 'Allow microphone access in Settings to leave voice notes.');
        return false;
      }
      perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return false;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    startedAt.current = Date.now();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    return true;
  }

  async function stop() {
    const started = await starting.current;
    starting.current = null;
    if (!started) return;
    await recorder.stop();
    // Back to the speaker for playback (iOS routes to the earpiece while recording is allowed)
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    const length = Date.now() - startedAt.current;
    // A double tap isn't a note; drop it quietly
    if (length < MIN_NOTE_MS || !recorder.uri) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onNote({ uri: recorder.uri, ms: length });
  }

  // Leaving mid-note (Pause, Back) keeps what was said
  const stopRef = useRef(stop);
  useEffect(() => {
    stopRef.current = stop;
  });
  useEffect(() => () => void (starting.current && stopRef.current()), []);

  function toggle() {
    if (starting.current) {
      setOn(false);
      stop();
      return;
    }
    setOn(true);
    starting.current = start()
      .catch(() => false)
      .then(ok => {
        if (!ok) {
          setOn(false);
          starting.current = null;
        }
        return ok;
      });
  }

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={recording ? `Stop recording, ${formatElapsed(ms)}` : label}
      accessibilityHint={recording ? 'Saves the voice note' : 'Starts recording; tap again to save'}
      accessibilityState={{ selected: recording }}
      style={style}>
      {children({ recording, ms })}
    </Pressable>
  );
}

/** Stop glyph for a recording mic button: a rounded white square, like Voice Memos. */
export function StopSquare({ size = 16, color = colors.white }: { size?: number; color?: string }) {
  return <View style={{ width: size, height: size, borderRadius: size * 0.22, backgroundColor: color }} />;
}

/** Pulsing red dot for "recording". */
export function RecDot({ size = 9 }: { size?: number }) {
  const o = useSharedValue(1);
  useEffect(() => {
    o.value = withRepeat(withTiming(0.25, { duration: 700 }), -1, true);
  }, [o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.recording }, style]} />;
}

/* ---------- Playback ---------- */

/**
 * A recorded voice note as a grey capsule, like an audio message in Messages: the same fill as the chips and
 * note fields around it, not an outlined box. Everything but the × plays and pauses (a big target for gloves);
 * × at the capsule's end deletes.
 */
export function VoiceNoteRow({ note, index, onRemove }: { note: VoiceNote; index: number; onRemove?: () => void }) {
  const player = useAudioPlayer({ uri: note.uri });
  const status = useAudioPlayerStatus(player);
  const total = status.duration || note.ms / 1000;
  const progress = total ? Math.min(1, status.currentTime / total) : 0;
  const name = `voice note ${index + 1}`;

  function toggle() {
    if (status.playing) return player.pause();
    if (status.didJustFinish || status.currentTime >= total - 0.05) player.seekTo(0);
    player.play();
  }

  return (
    <View style={styles.note}>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={`${status.playing ? 'Pause' : 'Play'} ${name}, ${formatElapsed(note.ms)}`}
        style={({ pressed }) => [styles.notePlay, !onRemove && styles.noteBare, pressed && styles.notePressed]}>
        <View style={styles.play}>
          <Icon name={status.playing ? 'pause' : 'play'} size={16} color={colors.white} strokeWidth={2.2} />
        </View>
        <View style={styles.noteTrack}>
          <View style={[styles.noteFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.noteTime}>{formatElapsed(status.playing ? status.currentTime * 1000 : note.ms)}</Text>
      </Pressable>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${name}`}
          style={({ pressed }) => [styles.noteRemove, pressed && styles.notePressed]}>
          <XSmall color={colors.stone} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { borderRadius: 10, backgroundColor: colors.fill },
  thumbRemove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.ink,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 48 high like a chip row's tap target; the play disc sits 6 in from the round end
  note: { flexDirection: 'row', height: 48, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.fill },
  notePlay: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 6, paddingRight: 6 },
  noteBare: { paddingRight: 18 },
  notePressed: { backgroundColor: colors.pressed },
  play: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  noteTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.hairline, overflow: 'hidden' },
  noteFill: { height: '100%', backgroundColor: colors.ink },
  noteTime: { fontSize: 13, color: colors.secondary, fontVariant: ['tabular-nums'], minWidth: 34, textAlign: 'right' },
  // × fills the capsule's height at its end, so the delete target is 48 tall
  noteRemove: { width: 44, alignItems: 'center', justifyContent: 'center', paddingRight: 4 },
});
