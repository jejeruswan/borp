// Drop-pin steps, shown inside the session's bottom sheet so the dropped pin stays visible on the map:
// 1. What's here? (glyph-over-name tiles, the same tile as step 3)  2. Measure: the question (its ? opens the
//    how-to), one guideline line that turns into the verdict as you measure, the number + unit centred
//    between − and +  3. Photo / library / voice tiles (recording, the mic grows into a red capsule), a one-line
//    note that grows, then Save (no subtitle: the map and step 2 already show the pin).
// Tapping a pin on the map opens PinView: what it is, where, the reading big with a small unit, the same line.
// Not in Figma yet; styled like the other survey screens.
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { CheckCircle, XSmall } from '@/components/icons';
import { Icon, type IconName } from '@/components/trails/icons';
import { GuidelineMark } from '@/components/trails/parts';
import { Button } from '@/components/ui';
import { PIN_KINDS, type PinKind, type PinKindInfo, formatPinValue, pinKind, pinMark } from '@/data/survey';
import type { Pin } from '@/state/survey';
import { colors, spring } from '@/theme';
import { PhotoThumb, StopSquare, TapToRecord, VoiceNoteRow, pickPhoto, takePhoto } from './media';
import { Chips, surveyStyles } from './parts';

/* ---------- Keyboard ---------- */

/** Height of the on-screen keyboard, so the sheet can ride above it. */
export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', e => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

/* ---------- Frame: header, scrolling body, pinned footer ---------- */

function Step({
  title,
  titleLabel,
  subtitle,
  help,
  onBack,
  onClose,
  closeLabel = 'Close',
  footer,
  children,
}: {
  title: string;
  /** What VoiceOver reads for the title, when the screen says more than the words (the kind, the pin). */
  titleLabel?: string;
  subtitle?: string;
  /** One-line how-to behind a ? beside the title. */
  help?: string;
  onBack?: () => void;
  onClose?: () => void;
  closeLabel?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const [helpOpen, setHelpOpen] = useState(false);
  // Leave the top of the map (and the dropped pin) showing
  const maxBody = Math.max(140, height - keyboard - insets.top - (keyboard ? 230 : 330));
  return (
    <View style={styles.step}>
      <View style={styles.header}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={({ pressed }) => [styles.headerBtn, pressed && surveyStyles.pressed]}>
            <Icon name="back" size={18} color={colors.ink} strokeWidth={2} />
          </Pressable>
        ) : null}
        <View style={styles.flex}>
          <View style={[styles.titleRow, !subtitle && styles.titleRowAlone]}>
            <Text style={styles.title} accessibilityRole="header" accessibilityLabel={titleLabel}>
              {title}
            </Text>
            {help ? (
              <Pressable
                onPress={() => setHelpOpen(h => !h)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="How to measure"
                accessibilityState={{ expanded: helpOpen }}
                style={({ pressed }) => pressed && surveyStyles.pressed}>
                <Icon name="help" size={19} color={helpOpen ? colors.navy : colors.tertiary} strokeWidth={1.8} />
              </Pressable>
            ) : null}
          </View>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {help && helpOpen ? (
            <Animated.Text entering={FadeIn.duration(200)} style={styles.help}>
              {help}
            </Animated.Text>
          ) : null}
        </View>
        {onClose ? (
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={closeLabel} style={({ pressed }) => [styles.headerBtn, pressed && surveyStyles.pressed]}>
            <XSmall size={14} color={colors.ink} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView style={{ maxHeight: maxBody }} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const pinPlace = (pin: Pin) => `Pin ${pin.n} · ${pin.mi.toFixed(2)} mi in`;

/* ---------- 1. What's here? ---------- */

export function KindStep({ pin, onPick, onClose }: { pin: Pin; onPick: (k: PinKind) => void; onClose: () => void }) {
  return (
    <Step title="What’s here?" subtitle={pinPlace(pin)} onClose={onClose} closeLabel="Cancel pin">
      <View style={styles.grid}>
        {PIN_KINDS.map(k => {
          const on = pin.kind === k.key;
          return (
            <Pressable
              key={k.key}
              onPress={() => {
                Haptics.selectionAsync();
                onPick(k.key);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${k.label}. ${k.hint}`}
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [styles.tile, on && styles.tileOn, pressed && surveyStyles.pressed]}>
              {/* The glyph and name say it; the hint is for the screen reader. Names sit in a two-line slot
                  so every glyph in a row lines up, whether its name wraps or not */}
              <Icon name={k.icon} size={26} color={on ? colors.white : colors.ink} strokeWidth={1.7} />
              <View style={styles.tileLabelSlot}>
                <Text style={[styles.tileLabel, on && styles.tileLabelOn]} numberOfLines={2}>
                  {k.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Step>
  );
}

/* ---------- 2. Measure ---------- */

export function MeasureStep({
  pin,
  lastTime,
  onChange,
  onBack,
  onNext,
}: {
  pin: Pin;
  /** What the last survey recorded for this, when it flagged it. */
  lastTime?: string;
  onChange: (patch: Partial<Pin>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const k = pinKind(pin.kind!);
  const mark = pinMark(pin);
  const measured = k.measure === 'none' ? !!pin.choice || !k.choices : pin.value !== undefined;
  const skip = () => {
    onChange({ value: undefined });
    onNext();
  };

  return (
    // The question and the pin's glyph on the map say what this is; VoiceOver hears the kind and place too
    <Step
      title={k.question}
      titleLabel={`${k.question} ${k.label}, ${pinPlace(pin)}`}
      help={k.howTo}
      onBack={onBack}
      footer={
        <>
          <Button label="Next" disabled={!measured} onPress={onNext} style={styles.mainButton} />
          {k.measure !== 'none' ? (
            <Pressable onPress={skip} accessibilityRole="button" style={({ pressed }) => [styles.quiet, pressed && surveyStyles.pressed]}>
              <Text style={styles.quietText}>Couldn’t measure</Text>
            </Pressable>
          ) : null}
        </>
      }>
      {k.guideline || lastTime ? (
        <View style={styles.context}>
          <GuidelineLine kind={k} mark={mark} />
          {lastTime ? <Text style={styles.guideText}>Last time {lastTime}</Text> : null}
        </View>
      ) : null}

      {/* The title asks the question, so the chips need no caption; the height under them does */}
      {k.choices ? <ChoiceWithOther kind={k} choice={pin.choice} onChange={choice => onChange({ choice })} /> : null}
      {k.measure === 'inches' ? (
        <View style={styles.field}>
          {k.choices ? <Text style={styles.fieldLabel}>Height</Text> : null}
          <Stepper value={pin.value} start={k.start ?? 0} onChange={value => onChange({ value })} label={k.key === 'obstacle' ? 'Height in inches' : 'Width in inches'} />
        </View>
      ) : null}
      {k.measure === 'level' ? <LevelReader kind={k} value={pin.value} onChange={value => onChange({ value })} /> : null}
    </Step>
  );
}

const OTHER = 'Other';

/**
 * The kind's chips; "Other" opens a field right under them to say what it is. What they type becomes the
 * pin's choice, so it reads as its name everywhere after (lists, the pin, BORP's side); blank stays "Other".
 */
function ChoiceWithOther({ kind, choice, onChange }: { kind: PinKindInfo; choice?: string; onChange: (choice: string | undefined) => void }) {
  const labels = kind.choices!.map(c => c.label);
  const isOther = !!choice && (choice === OTHER || !labels.includes(choice));
  const typed = isOther && choice !== OTHER ? choice : '';
  return (
    <>
      <Chips options={labels} value={isOther ? OTHER : choice} onChange={onChange} label={kind.choiceLabel ?? kind.label} />
      {isOther ? (
        <Animated.View entering={FadeIn.duration(200)}>
          <TextInput
            value={typed}
            onChangeText={t => onChange(t.trim() ? t : OTHER)}
            placeholder="What is it?"
            placeholderTextColor={colors.muted}
            selectionColor={colors.selection}
            autoFocus={!typed}
            autoCapitalize="sentences"
            returnKeyType="done"
            accessibilityLabel={`Other ${(kind.choiceLabel ?? kind.label).toLowerCase()}, what is it?`}
            style={styles.otherInput}
          />
        </Animated.View>
      ) : null}
    </>
  );
}

/**
 * One line that is first the guideline ("Guideline: 36 in or wider"), then the verdict as you measure:
 * meets it → a navy stroke check + "Passes · 36 in or wider" (the bar stays readable); doesn't → navy words
 * say how ("Narrower than 36 in"), which already carry the guideline. Never a coloured pill or warning glyph.
 */
function GuidelineLine({ kind, mark }: { kind: PinKindInfo; mark?: 'ok' | 'warn' }) {
  if (!kind.guideline) return null;
  if (mark === 'warn')
    return (
      <Text style={styles.fails} accessibilityLiveRegion="polite" accessibilityLabel={`${kind.fails ?? `Not ${kind.guideline.toLowerCase()}`}. Guideline ${kind.guideline}`}>
        {kind.fails ?? `Not ${kind.guideline.toLowerCase()}`}
      </Text>
    );
  return (
    <View style={styles.inline} accessible accessibilityLiveRegion="polite" accessibilityLabel={mark === 'ok' ? `Passes the guideline, ${kind.guideline}` : `Guideline, ${kind.guideline}`}>
      {mark === 'ok' ? <GuidelineMark mark="ok" /> : null}
      {mark === 'ok' ? (
        <Text style={styles.guideText}>
          <Text style={styles.guideStrong}>Passes</Text> · {kind.guideline}
        </Text>
      ) : (
        <Text style={styles.guideText}>
          Guideline: <Text style={styles.guideStrong}>{kind.guideline}</Text>
        </Text>
      )}
    </View>
  );
}

/** − [ 34 in ] + — type it, or nudge it with gloves on. The number and unit sit centred together. */
function Stepper({ value, start, onChange, label }: { value?: number; start: number; onChange: (v: number | undefined) => void; label: string }) {
  // Keep what they typed ("3." mid-entry) unless the value changed from elsewhere (−/+, Couldn't measure)
  const [text, setText] = useState(value === undefined ? '' : String(value));
  const shown = (text === '' ? undefined : Number(text)) === value ? text : value === undefined ? '' : String(value);
  const nudge = (d: number) => {
    Haptics.selectionAsync();
    onChange(Math.max(0, (value ?? start) + (value === undefined ? 0 : d)));
  };
  return (
    <View style={styles.stepper}>
      <StepButton icon="−" label="Less" onPress={() => nudge(-1)} />
      <View style={styles.stepValue}>
        {/* The field is as wide as its number (an invisible copy sizes it), so the unit stays beside it */}
        <View>
          <Text style={[styles.stepInput, styles.sizer]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {shown || String(start)}
          </Text>
          <TextInput
            value={shown}
            onChangeText={t => {
              const clean = t.replace(/[^0-9.]/g, '');
              setText(clean);
              onChange(clean === '' || isNaN(Number(clean)) ? undefined : Number(clean));
            }}
            placeholder={String(start)}
            placeholderTextColor={PLACEHOLDER}
            keyboardType="decimal-pad"
            returnKeyType="done"
            maxLength={5}
            accessibilityLabel={label}
            style={[styles.stepInput, StyleSheet.absoluteFill]}
          />
        </View>
        <Text style={[styles.stepUnit, value === undefined && styles.levelEmpty]}>in</Text>
      </View>
      <StepButton icon="+" label="More" onPress={() => nudge(1)} />
    </View>
  );
}

function StepButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.stepBtn, pressed && surveyStyles.pressed]}>
      <Text style={styles.stepBtnText}>{icon}</Text>
    </Pressable>
  );
}

/**
 * "Lay your phone on the path" slope reading. MOCKED for the prototype: it wobbles for a couple of seconds
 * and settles on a made-up number. The real app would read the phone's tilt (expo-sensors DeviceMotion).
 */
function LevelReader({ kind, value, onChange }: { kind: PinKindInfo; value?: number; onChange: (v: number | undefined) => void }) {
  const [reading, setReading] = useState(false);
  const [live, setLive] = useState(0);
  const tilt = useSharedValue(value ?? 0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  function read() {
    // Grade readings land between 2 and 9%, cross slopes between 0.5 and 6.5%, so both verdicts show up
    const target = Math.round((kind.key === 'grade' ? 2 + Math.random() * 7 : 0.5 + Math.random() * 6) * 10) / 10;
    setReading(true);
    onChange(undefined);
    tilt.value = withRepeat(withSequence(withTiming(target + 3, { duration: 220 }), withTiming(target - 2, { duration: 260 })), 4, true);
    const started = Date.now();
    timer.current = setInterval(() => {
      const t = (Date.now() - started) / 2200;
      if (t >= 1) {
        clearInterval(timer.current!);
        timer.current = null;
        cancelAnimation(tilt);
        tilt.value = withSpring(target, spring.pop);
        setReading(false);
        onChange(target);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      }
      // Jitter that narrows in on the target
      setLive(Math.max(0, target + (Math.random() - 0.5) * 6 * (1 - t)));
    }, 90);
  }

  // Like Apple's Level: one thick black line that tilts with the path. Exaggerated so a few percent is
  // visible (1% ≈ 2°); uphill lifts its right end.
  const line = useAnimatedStyle(() => ({ transform: [{ rotate: `${-Math.max(-20, Math.min(20, tilt.value * 2))}deg` }] }));
  const shown = reading ? live : value;

  return (
    <View style={styles.level}>
      {/* Before a reading, a greyed 0.0% (like a field's placeholder) shows where the number lands */}
      <Text
        style={[styles.levelValue, shown === undefined && styles.levelEmpty]}
        accessibilityLabel={shown === undefined ? 'No reading yet' : `${shown.toFixed(1)} percent`}
        accessibilityLiveRegion="polite">
        {(shown ?? 0).toFixed(1)}
        <Text style={[styles.levelUnit, shown === undefined && styles.levelEmpty]}>%</Text>
      </Text>
      <View style={styles.levelStage} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Animated.View style={[styles.levelLine, line]} />
      </View>
      <Text style={[surveyStyles.faint, styles.center]}>{reading ? 'Hold still…' : kind.key === 'grade' ? 'Phone pointing uphill' : 'Phone across the path'}</Text>
      <Button
        label={reading ? 'Reading…' : value === undefined ? 'Read slope' : 'Read again'}
        variant="soft"
        icon={<Icon name="level" size={20} color={colors.ink} />}
        disabled={reading}
        onPress={read}
        style={styles.levelBtn}
      />
    </View>
  );
}

/* ---------- 3. Photo, voice, note ---------- */

export function EvidenceStep({ pin, onChange, onBack, onSave }: { pin: Pin; onChange: (patch: Partial<Pin>) => void; onBack: () => void; onSave: () => void }) {
  const [rec, setRec] = useState({ recording: false, ms: 0 });
  // Web previews only: a browser's text area doesn't grow with its text, so size it to what's typed
  const [webNoteHeight, setWebNoteHeight] = useState<number>();
  const addPhoto = async (from: 'camera' | 'library') => {
    const uri = from === 'camera' ? await takePhoto() : await pickPhoto();
    if (uri) onChange({ photos: [...pin.photos, uri] });
  };
  return (
    <Step
      title="Show what you saw"
      // The last step and the map already show the pin; Save being ready says this is optional
      titleLabel={`Show what you saw, optional. ${pin.kind ? pinKind(pin.kind).label : 'Pin'}: ${formatPinValue(pin)}`}
      onBack={onBack}
      footer={
        <Button
          label="Save pin"
          disabled={rec.recording}
          onPress={onSave}
          accessibilityHint={rec.recording ? 'Stop the voice note first' : 'Photos, voice and notes are optional'}
          style={styles.mainButton}
        />
      }>
      {/* Three equal ways in: camera, library, voice */}
      <View style={styles.capture}>
        <CaptureTile icon="camera" label="Take photo" onPress={() => addPhoto('camera')} />
        <CaptureTile icon="image" label="Library" accessibilityLabel="Choose from library" onPress={() => addPhoto('library')} />
        <TapToRecord
          label="Record voice note"
          onNote={note => onChange({ voice: [...pin.voice, note] })}
          onStateChange={setRec}
          style={({ pressed }) => [styles.captureTile, pressed && surveyStyles.pressed]}>
          {({ recording, ms }) =>
            recording ? (
              <RecordingCapsule ms={ms} />
            ) : (
              <>
                <Icon name="mic" size={26} color={colors.ink} strokeWidth={1.7} />
                <Text style={styles.captureLabel}>Voice note</Text>
              </>
            )
          }
        </TapToRecord>
      </View>

      {pin.photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {pin.photos.map((uri, i) => (
            <PhotoThumb key={uri} uri={uri} onRemove={() => onChange({ photos: pin.photos.filter((_, j) => j !== i) })} />
          ))}
        </ScrollView>
      ) : null}
      {pin.voice.length ? (
        <View style={styles.notes}>
          {pin.voice.map((v, i) => (
            <VoiceNoteRow key={v.uri} note={v} index={i} onRemove={() => onChange({ voice: pin.voice.filter((_, j) => j !== i) })} />
          ))}
        </View>
      ) : null}

      <TextInput
        value={pin.note ?? ''}
        onChangeText={note => onChange({ note })}
        placeholder="Add a note"
        placeholderTextColor={colors.muted}
        multiline
        // One line to start, growing as you write (native does this itself; a browser's text area opens two
        // lines tall and scrolls instead)
        rows={Platform.OS === 'web' ? 1 : undefined}
        onContentSizeChange={Platform.OS === 'web' ? e => setWebNoteHeight(e.nativeEvent.contentSize.height) : undefined}
        accessibilityLabel="Note"
        style={[styles.noteInput, webNoteHeight ? { height: webNoteHeight } : null]}
      />
    </Step>
  );
}

/**
 * Recording on Show what you saw: the tile stays grey and the mic grows into a red capsule (stop square + live
 * time), the same capsule the session's and trailhead's mics turn into. A whole red tile was the largest red in
 * the app; the capsule says "recording" with less of it, and the growing shape says the tap took.
 */
function RecordingCapsule({ ms }: { ms: number }) {
  const reduceMotion = useReducedMotion();
  const grow = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (!reduceMotion) grow.set(withSpring(1, spring.glide));
  }, [grow, reduceMotion]);
  // From a circle where the mic was to the capsule
  const shape = useAnimatedStyle(() => ({ width: REC_H + (REC_W - REC_H) * grow.get() }));
  return (
    <Animated.View style={[styles.recCapsule, shape]}>
      <StopSquare size={14} />
      <Animated.Text entering={reduceMotion ? undefined : FadeIn.duration(160).delay(120)} numberOfLines={1} style={styles.recTime}>
        {formatMs(ms)}
      </Animated.Text>
    </Animated.View>
  );
}

function CaptureTile({ icon, label, accessibilityLabel, onPress }: { icon: IconName; label: string; accessibilityLabel?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} style={({ pressed }) => [styles.captureTile, pressed && surveyStyles.pressed]}>
      <Icon name={icon} size={26} color={colors.ink} strokeWidth={1.7} />
      <Text style={styles.captureLabel}>{label}</Text>
    </Pressable>
  );
}

const formatMs = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/* ---------- Tapping a pin on the map ---------- */

export function PinView({ pin, onEdit, onDelete, onClose }: { pin: Pin; onEdit: () => void; onDelete: () => void; onClose: () => void }) {
  const k = pin.kind ? pinKind(pin.kind) : undefined;
  const mark = pinMark(pin);
  const confirmDelete = () =>
    Alert.alert(`Delete pin ${pin.n}?`, 'Its photos and voice notes go too.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);

  // Name it by what was found ("Rock", "Bench") when the kind's own name is vaguer; the map glyph shows the kind
  const named = k && k.key !== 'surface' && pin.choice && pin.choice !== 'Other' ? pin.choice : undefined;
  return (
    <Step
      title={named ?? k?.label ?? 'Voice note'}
      titleLabel={named && k ? `${named}, ${k.label}` : undefined}
      subtitle={pinPlace(pin)}
      onClose={onClose}
      footer={
        <View style={styles.viewActions}>
          <Button
            label={k ? 'Edit' : 'Add details'}
            variant={k ? 'soft' : 'primary'}
            icon={<Icon name="edit" size={18} color={k ? colors.ink : colors.white} />}
            onPress={onEdit}
            style={k ? { ...styles.flex, ...styles.mainButton, ...styles.softFill } : { ...styles.flex, ...styles.mainButton }}
          />
          <Pressable onPress={confirmDelete} accessibilityRole="button" accessibilityLabel="Delete pin" style={({ pressed }) => [styles.trash, pressed && surveyStyles.pressed]}>
            <Icon name="trash" size={20} color={colors.error} />
          </Pressable>
        </View>
      }>
      {k && named && k.measure === 'none' && !k.guideline ? null : k ? (
        // The reading, big number and small unit like the trail page; the guideline line under it.
        // A named thing with nothing to measure ("Bench", "Picnic table") is all title: no empty block under it
        <View style={styles.reading}>
          <Reading pin={pin} kind={k} named={!!named} />
          <GuidelineLine kind={k} mark={mark} />
        </View>
      ) : (
        <Text style={surveyStyles.meta}>Add what it is when you can, or leave it for BORP to listen to.</Text>
      )}
      {pin.photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {pin.photos.map(uri => (
            <PhotoThumb key={uri} uri={uri} size={84} />
          ))}
        </ScrollView>
      ) : null}
      {pin.voice.length ? (
        <View style={styles.notes}>
          {pin.voice.map((v, i) => (
            <VoiceNoteRow key={v.uri} note={v} index={i} />
          ))}
        </View>
      ) : null}
      {pin.note ? <Text style={styles.noteText}>{pin.note}</Text> : null}
    </Step>
  );
}

/** `36` big, `in` small. A surface reads as its word; nothing measured shows greyed, like the empty slope. */
function Reading({ pin, kind, named }: { pin: Pin; kind: PinKindInfo; named: boolean }) {
  if (pin.value !== undefined) {
    const level = kind.measure === 'level';
    return (
      <Text style={styles.readingValue} accessibilityLabel={level ? `${pin.value.toFixed(1)} percent` : `${pin.value} inches`}>
        {level ? pin.value.toFixed(1) : pin.value}
        <Text style={styles.readingUnit}>{level ? '%' : ' in'}</Text>
      </Text>
    );
  }
  // The title already says what it is ("Rock"); say only that it wasn't measured
  if (named) return kind.measure === 'none' ? null : <Text style={[styles.readingValue, styles.readingEmpty]}>Not measured</Text>;
  return <Text style={[styles.readingValue, !pin.choice && styles.readingEmpty]}>{formatPinValue(pin)}</Text>;
}

/** Navy check for re-check rows the survey has covered; the row's label already says "checked" to VoiceOver. */
export function Checked() {
  return <CheckCircle size={20} color={colors.navy} />;
}

const FILL = colors.fill; // quiet filled surface for controls in the sheet
// The recording capsule on the voice tile: as tall as the session's trailhead mic, wide enough for ■ 0:00
const REC_H = 44;
const REC_W = 84;
const PLACEHOLDER = colors.placeholder;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignSelf: 'center', textAlign: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },

  // One text system: title 20 semibold, body 15 (secondary for context), captions 13 semibold
  step: { gap: 20 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  headerBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: FILL, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  // Centred on the 36pt back button when there's no line under it
  titleRowAlone: { minHeight: 36 },
  title: { flexShrink: 1, fontSize: 20, lineHeight: 25, fontWeight: '600', color: colors.ink },
  subtitle: { fontSize: 15, lineHeight: 20, color: colors.secondary, marginTop: 2, fontVariant: ['tabular-nums'] },
  mainButton: { height: 56, borderRadius: 28 },
  quiet: { alignSelf: 'center', height: 40, justifyContent: 'center', paddingHorizontal: 16 },
  quietText: { fontSize: 15, fontWeight: '500', color: colors.secondary },
  body: { gap: 24, paddingBottom: 4 },
  footer: { gap: 4 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  // Big filled targets, three across so the map stays in view; black once chosen, like a chip (seen going Back)
  // Same tile as Show what you saw's (glyph over name, centred, 96 high) so the flow has one tile
  tile: { flexBasis: '30%', flexGrow: 1, height: 96, paddingHorizontal: 8, gap: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: FILL },
  tileOn: { backgroundColor: colors.ink },
  tileLabelOn: { color: colors.white },
  tileLabelSlot: { height: 38, justifyContent: 'center' },
  tileLabel: { fontSize: 15, lineHeight: 19, fontWeight: '600', color: colors.ink, textAlign: 'center' },

  context: { gap: 4 },
  guideText: { fontSize: 15, lineHeight: 20, color: colors.secondary },
  guideStrong: { fontWeight: '600', color: colors.ink },
  fails: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: colors.navy },
  reading: { gap: 4 },
  readingValue: { fontSize: 32, lineHeight: 38, fontWeight: '600', letterSpacing: -0.4, color: colors.ink, fontVariant: ['tabular-nums'] },
  readingUnit: { fontSize: 17, fontWeight: '500', letterSpacing: 0, color: colors.tertiary },
  readingEmpty: { color: PLACEHOLDER },

  field: { gap: 10 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.tertiary },
  help: { fontSize: 15, lineHeight: 21, color: colors.ink, marginTop: 8 },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: FILL },
  stepBtnText: { fontSize: 26, fontWeight: '400', color: colors.ink, marginTop: -2 },
  stepValue: { flex: 1, height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 16, backgroundColor: FILL },
  stepInput: { minWidth: 24, fontSize: 30, fontWeight: '600', color: colors.ink, textAlign: 'center', fontVariant: ['tabular-nums'], padding: 0 },
  sizer: { opacity: 0, paddingHorizontal: 2 },
  // Big number, small unit, like the reading on a saved pin
  stepUnit: { fontSize: 17, fontWeight: '500', color: colors.tertiary, marginTop: 6 },

  level: { gap: 4 },
  levelValue: { fontSize: 44, lineHeight: 52, fontWeight: '600', letterSpacing: -0.6, color: colors.ink, textAlign: 'center', fontVariant: ['tabular-nums'] },
  levelUnit: { fontSize: 22, fontWeight: '500', letterSpacing: 0, color: colors.tertiary },
  levelEmpty: { color: PLACEHOLDER },
  levelStage: { height: 52, alignItems: 'center', justifyContent: 'center' },
  levelLine: { width: '30%', height: 5, borderRadius: 2.5, backgroundColor: colors.ink },
  levelBtn: { marginTop: 16, backgroundColor: FILL },

  capture: { flexDirection: 'row', gap: 10 },
  captureTile: { flex: 1, height: 96, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: FILL },
  captureLabel: { fontSize: 15, fontWeight: '600', color: colors.ink, fontVariant: ['tabular-nums'] },
  // Recording: the red capsule the mic grows into, centred in the grey tile (see RecordingCapsule)
  recCapsule: { height: REC_H, borderRadius: REC_H / 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden', backgroundColor: colors.recording },
  recTime: { fontSize: 15, fontWeight: '600', color: colors.white, fontVariant: ['tabular-nums'] },
  thumbs: { gap: 12, paddingTop: 6, paddingRight: 6, paddingLeft: 2 },
  notes: { gap: 8 },
  // One line, like the Other field, growing as you write (a tall empty box under three tiles read as a fourth
  // tile). outlineWidth only affects web previews (the browser's focus ring)
  noteInput: { minHeight: 48, maxHeight: 132, paddingHorizontal: 14, paddingTop: 13.5, paddingBottom: 13.5, borderRadius: 16, fontSize: 15, lineHeight: 21, color: colors.ink, textAlignVertical: 'top', backgroundColor: FILL, outlineWidth: 0, outlineColor: 'transparent' },
  noteText: { fontSize: 15, lineHeight: 21, color: colors.ink },
  otherInput: { height: 48, paddingHorizontal: 14, borderRadius: 16, fontSize: 15, color: colors.ink, backgroundColor: FILL },

  viewActions: { flexDirection: 'row', gap: 10 },
  softFill: { backgroundColor: FILL },
  trash: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: FILL },
});
