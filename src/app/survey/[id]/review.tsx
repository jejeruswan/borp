// Wrap-up — not in Figma yet. Opened from Finish on the paused session (Pause → Finish, like a workout).
// Only what needs you, not everything you did: the trail with your pins on the map (tap one to fix it),
// a one-tap answer for each thing the last survey flagged that no pin re-checked ("Still there", "Gone",
// "Didn't check": a missing pin can mean it's fixed, so ask), voice pins still without details, and an
// optional note. Send fills up as the answers come in. Trailhead answers aren't repeated here; they were
// given minutes ago. Back returns to the paused session.
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { RED, RecDot, StopSquare, TapToRecord, VoiceNoteRow } from '@/components/survey/media';
import { Chips, GUTTER, Section, SurveyScreen } from '@/components/survey/parts';
import { RouteOverview, sessionMap, walkPosition } from '@/components/survey/session-map';
import { PinRow } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { Button } from '@/components/ui';
import { pinIcon, pinMark, recheckAnswers, recheckCoverage, recheckWas } from '@/data/survey';
import { type Session, type VoiceNote, formatElapsed, useElapsed, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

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
  const { session: live, answerRecheck, setFocusPin, submit } = useSurvey();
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

  if (!trail || !session) return null;

  const pins = session.pins;
  const map = sessionMap(trail.id);
  const walk = walkPosition(elapsed, map.route, map.aspect);
  const miles = walk.progress * trail.miles;
  const unfinished = pins.filter(p => !p.kind);
  // Re-check items no pin covered: each gets a one-tap answer
  const open = recheckCoverage(trail, pins, session.trailhead).filter(r => !r.done);
  const answered = open.filter(r => session.recheck[r.key]).length;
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
          style={styles.ctaButton}
        />
      }>
      <RouteOverview
          trailId={trail.id}
          trace={walk.trace}
          pins={pins.map(p => ({ id: p.id, n: p.n, x: p.x, y: p.y, icon: p.kind ? pinIcon(p.kind) : undefined, mark: pinMark(p), needsDetails: !p.kind }))}
          width={screenW - GUTTER * 2}
          height={220}
          onPinPress={openPin}
        />

      {/* What the last survey flagged and no pin covered. The answers say it: no "not re-checked" list */}
      {open.length ? (
        <Section title="From last time">
          <View>
            {open.map((r, i) => (
              <View key={r.key} style={[styles.question, i > 0 && styles.divider]}>
                <View style={styles.row} accessible accessibilityLabel={`${r.label}, last time ${r.was}`}>
                  <Icon name={r.icon} size={20} color={colors.secondary} strokeWidth={1.7} />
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

      {/* Voice pins say "Needs details" in navy on their own row; tapping one opens it on the map */}
      {unfinished.length ? (
        <Section title="Voice pins">
          <View>
            {unfinished.map((p, i) => (
              <PinRow key={p.id} pin={p} divider={i > 0} onPress={() => openPin(p.id)} />
            ))}
          </View>
        </Section>
      ) : null}

      <Section title="Anything else?">
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Detours, closures, how it felt…"
          placeholderTextColor={colors.tertiary}
          multiline
          accessibilityLabel="Note for BORP about the trail as a whole, optional"
          style={styles.note}
        />
        {voice.map((v, i) => (
          <VoiceNoteRow key={v.uri} note={v} index={i} onRemove={() => setVoice(list => list.filter(x => x !== v))} />
        ))}
        <TapToRecord
          label="Voice note for BORP"
          onNote={n => setVoice(list => [...list, n])}
          onStateChange={setRec}
          style={({ pressed }) => [styles.talk, rec.recording && styles.talkRec, pressed && styles.talkPressed]}>
          {({ recording, ms }) =>
            recording ? (
              <>
                <RecDot />
                <Text style={[styles.talkText, { color: RED }]}>{formatElapsed(ms)}</Text>
                <View style={styles.talkStop}>
                  <StopSquare size={10} />
                </View>
              </>
            ) : (
              <>
                <Icon name="mic" size={20} color={colors.ink} strokeWidth={1.8} />
                <Text style={styles.talkText}>Record a voice note</Text>
              </>
            )
          }
        </TapToRecord>
      </Section>
    </SurveyScreen>
  );
}

const styles = StyleSheet.create({
  ctaButton: { height: 56, borderRadius: 28 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },

  question: { gap: 4, paddingBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  rowLabel: { fontSize: 15, color: colors.ink },
  rowWas: { flex: 1, fontSize: 15, color: colors.tertiary, textAlign: 'right', fontVariant: ['tabular-nums'] },

  note: { minHeight: 96, padding: 14, borderRadius: 14, fontSize: 15, lineHeight: 21, color: colors.ink, textAlignVertical: 'top', backgroundColor: colors.fill },
  talk: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 26, backgroundColor: colors.fill },
  talkRec: { backgroundColor: '#fdecea' },
  talkPressed: { opacity: 0.6 },
  talkStop: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: RED },
  talkText: { fontSize: 15, fontWeight: '500', color: colors.ink, fontVariant: ['tabular-nums'] },
});
