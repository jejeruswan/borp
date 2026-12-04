// Wrap-up — not in Figma yet. Opened from Finish on the paused session (Pause → Finish, like a workout).
// Everything you're about to send, on one page, so you can look it over before BORP sees it:
//   - the trail with your pins on the map, and every pin listed under it in the order you dropped them (tap
//     one to fix it on the map, swipe it left to delete it; a voice pin says "Needs details" in navy)
//   - a one-tap answer for each thing the last survey flagged that no pin re-checked ("Still there", "Gone",
//     "Didn't check": a missing pin can mean it's fixed, so ask; each sits on the map as the session's grey
//     spot, under your pins, and its row leads with the same grey disc, so you see where it was)
//   - the four trailhead answers, as the sent survey shows them; the heading opens them to change
//   - an optional note: one field with the mic in its corner (no second voice-note button under it).
// Send fills up as the answers come in. Back returns to the paused session.
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { Section, divider } from '@/components/list';
import { StopSquare, TapToRecord, VoiceNoteRow } from '@/components/survey/media';
import { Chips, SurveyScreen } from '@/components/survey/parts';
import { RouteOverview, SpotGlyph, routePoint, sessionMap, spotIcon, walkPosition } from '@/components/survey/session-map';
import { TrailheadList } from '@/components/survey/submission-body';
import { PinRow } from '@/components/survey/summary';
import { problemSpots } from '@/components/trails/access';
import { Icon } from '@/components/trails/icons';
import { Button } from '@/components/ui';
import { pinIcon, pinMark, recheckAnswers, recheckCoverage, recheckWas } from '@/data/survey';
import { type Session, type VoiceNote, formatElapsed, useElapsed, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, spring } from '@/theme';

/** Long enough for the wheel loader to read as "sending", short enough not to feel slow. */
const SEND_MS = 900;

/** 3 min, 1 h 05 min */
function formatDuration(ms: number) {
  const m = Math.max(1, Math.round(ms / 60_000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

export default function WrapUpScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);
  const { session: live, answerRecheck, setFocusPin, submit, removePin } = useSurvey();
  const { width: screenW } = useWindowDimensions();
  // Keep showing the survey while this screen is replaced by Sent (the session is gone by then)
  const [kept, setKept] = useState<Session | null>(live);
  if (live && live !== kept) setKept(live);
  const session = live ?? kept;
  const elapsed = useElapsed(session);
  const [note, setNote] = useState('');
  const [voice, setVoice] = useState<VoiceNote[]>([]);
  const [rec, setRec] = useState({ recording: false, ms: 0 });
  const [sending, setSending] = useState(false);
  const reduceMotion = useReducedMotion();
  const layout = reduceMotion ? undefined : LinearTransition.springify(spring.glide.duration).dampingRatio(spring.glide.dampingRatio);

  if (!trail || !session) return null;

  const pins = session.pins;
  const map = sessionMap(trail.id);
  const walk = walkPosition(elapsed, map.route, map.aspect);
  const miles = walk.progress * trail.miles;
  // Re-check items no pin covered: each gets a one-tap answer
  const open = recheckCoverage(trail, pins, session.trailhead).filter(r => !r.done);
  const answered = open.filter(r => session.recheck[r.key]).length;
  // Where the open ones were: grey on the map, as in the session, and the same grey disc leads each row
  // (trailhead items keep their glyph)
  const openSpots = problemSpots(trail).filter(s => open.some(r => r.key === s.key));
  const spots = new Set(openSpots.map(s => s.key));
  const waiting = answered < open.length;

  // Back to the session with that pin open on the map
  const openPin = (pinId: string) => {
    setFocusPin(pinId);
    router.back();
  };

  const send = () => {
    setSending(true);
    setTimeout(() => {
      const sub = submit({ note, voice, miles });
      if (!sub) return setSending(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace({ pathname: '/survey/[id]/sent', params: { id, sub: sub.id } });
    }, SEND_MS);
  };

  const summary = [`${miles.toFixed(1)} mi`, formatDuration(elapsed), pins.length && `${pins.length} ${pins.length === 1 ? 'pin' : 'pins'}`].filter(Boolean).join(' · ');

  return (
    <SurveyScreen
      title={trail.name}
      subtitle={summary}
      cta={
        <Button
          label={sending ? 'Sending…' : waiting ? `${answered} of ${open.length} answered` : 'Send to BORP'}
          loading={sending}
          disabled={waiting}
          progress={open.length ? answered / open.length : undefined}
          onPress={send}
          accessibilityHint={waiting ? 'Answer the questions from last time first' : 'Saves on your phone and sends when there’s signal'}
          size="large"
        />
      }>
      <RouteOverview
          trailId={trail.id}
          trace={walk.trace}
          pins={pins.map(p => ({ id: p.id, n: p.n, x: p.x, y: p.y, icon: p.kind ? pinIcon(p.kind) : undefined, mark: pinMark(p), needsDetails: !p.kind }))}
          spots={openSpots.map(s => ({ id: s.key, n: 0, ...routePoint(s.at, map.route, map.aspect), icon: spotIcon(s.key, s.icon) }))}
          width={screenW - GUTTER * 2}
          height={220}
          onPinPress={openPin}
        />

      {/* Every pin, as the map numbers them */}
      {pins.length ? (
        <Section title="Your pins" gap={4}>
          <View>
            {pins.map((p, i) => (
              <PinRow key={p.id} pin={p} divider={i > 0} onPress={() => openPin(p.id)} onDelete={() => removePin(p.id)} />
            ))}
          </View>
        </Section>
      ) : null}

      {/* What the last survey flagged and no pin covered. The answers say it: no "not re-checked" list */}
      {open.length ? (
        <Section title="From last time">
          <View>
            {open.map((r, i) => (
              <View key={r.key} style={[styles.question, i > 0 && divider]}>
                <View style={styles.row} accessible accessibilityLabel={`${r.label}, last time ${r.was}`}>
                  <View style={styles.glyph}>
                    {spots.has(r.key) ? <SpotGlyph icon={spotIcon(r.key, r.icon)} /> : <Icon name={r.icon} size={18} color={colors.secondary} strokeWidth={1.7} />}
                  </View>
                  <Text style={styles.rowLabel}>{r.label}</Text>
                  <Text style={styles.rowWas} numberOfLines={1}>
                    was {recheckWas(r)}
                  </Text>
                </View>
                <Chips options={recheckAnswers(r)} value={session.recheck[r.key]} onChange={v => answerRecheck(r.key, v)} label={r.label} clearable />
              </View>
            ))}
          </View>
        </Section>
      ) : null}

      {/* What you answered at the start; the heading opens them to change */}
      <Section
        title="At the trailhead"
        gap={4}
        onPress={() => router.push({ pathname: '/survey/[id]/trailhead-edit', params: { id } })}
        accessibilityHint="Change an answer">
        <TrailheadList answers={session.trailhead} media={session.trailheadMedia} />
      </Section>

      {/* One field: type, or tap the mic in its corner (like dictation in Messages). Recording, the mic
          widens into the red capsule with the live time, as in the session and at the trailhead */}
      <Section title="Anything else?">
        <View style={styles.noteField}>
          <Animated.View layout={layout} style={styles.flex}>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Detours, closures, how it felt…"
              placeholderTextColor={colors.tertiary}
              multiline
              accessibilityLabel="Note for BORP about the trail as a whole, optional"
              style={styles.note}
            />
          </Animated.View>
          <Animated.View layout={layout}>
            <TapToRecord
              label="Voice note for BORP"
              onNote={n => setVoice(list => [...list, n])}
              onStateChange={setRec}
              style={({ pressed }) => [styles.mic, pressed && styles.micPressed, rec.recording && styles.micRec]}>
              {({ recording, ms }) =>
                recording ? (
                  <>
                    <StopSquare size={12} />
                    <Text style={styles.micTime}>{formatElapsed(ms)}</Text>
                  </>
                ) : (
                  <Icon name="mic" size={22} color={colors.ink} strokeWidth={1.8} />
                )
              }
            </TapToRecord>
          </Animated.View>
        </View>
        {voice.map((v, i) => (
          <VoiceNoteRow key={v.uri} note={v} index={i} onRemove={() => setVoice(list => list.filter(x => x !== v))} />
        ))}
      </Section>
    </SurveyScreen>
  );
}

const styles = StyleSheet.create({
  question: { gap: 4, paddingBottom: 16 },
  // The session sheet's re-check row: a 26 glyph slot, 14 to the name
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52 },
  glyph: { width: 26, alignItems: 'center' },
  rowLabel: { fontSize: 15, color: colors.ink },
  rowWas: { flex: 1, fontSize: 15, color: colors.tertiary, textAlign: 'right', fontVariant: ['tabular-nums'] },

  flex: { flex: 1 },
  // The grey field holds the text and, in its bottom corner, the mic
  noteField: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 96, borderRadius: 14, backgroundColor: colors.fill, paddingRight: 6, paddingBottom: 6 },
  // outlineWidth only affects web previews (the browser's focus ring would outline the text and not the mic)
  note: { flex: 1, minHeight: 90, paddingTop: 14, paddingLeft: 14, paddingRight: 4, paddingBottom: 8, fontSize: 15, lineHeight: 21, color: colors.ink, textAlignVertical: 'top', outlineWidth: 0, outlineColor: 'transparent' },
  mic: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  micPressed: { backgroundColor: colors.pressed },
  // Min width keeps 0:0x → 1:00 from nudging it
  micRec: { width: 'auto', minWidth: 96, flexDirection: 'row', gap: 8, paddingHorizontal: 18, backgroundColor: colors.recording },
  micTime: { fontSize: 15, fontWeight: '600', color: colors.white, fontVariant: ['tabular-nums'] },
});
