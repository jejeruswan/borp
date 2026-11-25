// Reviewing one survey — BORP's side, not in Figma yet. In the order Bonnie works through it:
//   1. Pins       the route with the pins, then the list mirroring it; tap one to correct its label or
//                 reading, fix a typo in its note, or blur faces in its photos. Changed ones say what they were.
//   2. Trailhead  the four answers; tap one to correct it
//   3. Note       the surveyor's note, editable in place for typos
//   4. Messages   the conversation with the surveyor (BORP's note when it sent the survey back, replies)
// Then Send back (asks for a change, in a message) or Preview, which shows the trail page as it'll read and
// publishes from there. What the surveyor sent never changes: BORP edits its own copy (Fix), so the
// surveyor's profile still shows what they sent.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { BlurredPhoto } from '@/components/admin/blurred-photo';
import { useFix, useNames, useSurveyors } from '@/components/admin/parts';
import { Section, divider } from '@/components/list';
import { Composer, Thread } from '@/components/messages';
import { Chips, surveyStyles } from '@/components/survey/parts';
import { PinBubble, RouteOverview, sessionMap } from '@/components/survey/session-map';
import { SUBMISSION_LABEL, formatWhen } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { Button } from '@/components/ui';
import { pinWas } from '@/data/review';
import { TRAILHEAD_QUESTIONS, formatPinValue, pinIcon, pinKind, pinMark } from '@/data/survey';
import type { TrailheadKey } from '@/data/trails';
import { type Message, type Pin, type Submission, photoKey, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors } from '@/theme';

export default function ReviewSurveyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allSubmissions, sendMessage } = useSurvey();
  const sub = allSubmissions.find(s => s.id === id);
  const trail = useTrails().getTrail(sub?.trailId ?? '');
  const { fix, setFix } = useFix(sub);
  const { first } = useNames();
  const surveyors = useSurveyors();
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState<TrailheadKey | null>(null);

  if (!sub || !trail || !fix) {
    return (
      <SubScreen title="Survey not found">
        <Text style={surveyStyles.meta}>It may have been merged into another survey.</Text>
      </SubScreen>
    );
  }

  const name = first(sub.by);
  const published = sub.status === 'published';
  const conversation: Message[] = [
    ...(sub.review && sub.status !== 'published' ? [{ id: 'review', from: 'borp' as const, text: sub.review.note, at: sub.review.at }] : []),
    ...(sub.messages ?? []),
  ].sort((a, b) => a.at - b.at);
  const subtitle = [surveyors(sub), formatWhen(sub.sentAt), `${sub.miles.toFixed(1)} mi`, `${fix.pins.length} pins`].join(' · ');
  const mapW = width - GUTTER * 2;

  return (
    <SubScreen
      title={trail.name}
      subtitle={sub.status === 'review' ? subtitle : `${SUBMISSION_LABEL[sub.status]} · ${subtitle}`}
      cta={
        published ? (
          <Button label="View trail" variant="soft" size="large" onPress={() => router.push({ pathname: '/trail/[id]', params: { id: trail.id } })} style={styles.soft} />
        ) : (
          <View style={styles.ctaRow}>
            {sub.status === 'review' ? (
              <Button
                label="Send back"
                variant="soft"
                size="large"
                onPress={() => router.push({ pathname: '/admin/survey/[id]/send-back', params: { id: sub.id } })}
                accessibilityHint={`Asks ${name} for a change`}
                style={{ ...styles.flex, ...styles.soft }}
              />
            ) : null}
            <Button
              label="Preview"
              size="large"
              onPress={() => router.push({ pathname: '/admin/survey/[id]/preview', params: { id: sub.id } })}
              accessibilityHint="Shows the trail page as it’ll read, then publish"
              style={styles.flex}
            />
          </View>
        )
      }>
      {fix.pins.length ? (
        <Section title="Pins">
          <View style={styles.map}>
            <RouteOverview
              trailId={trail.id}
              trace={sessionMap(trail.id).route}
              pins={fix.pins.map(p => ({ id: p.id, n: p.n, x: p.x, y: p.y, icon: p.kind ? pinIcon(p.kind) : undefined, mark: pinMark(p), needsDetails: !p.kind }))}
              width={mapW}
              height={Math.round(mapW * 1.1)}
              onPinPress={pinId => !published && openPin(sub.id, pinId)}
            />
          </View>
          <View>
            {fix.pins.map((p, i) => (
              <ReviewPinRow key={p.id} sub={sub} pin={p} blurs={fix.blurs} hidden={fix.hidden} divider={i > 0} onPress={published ? undefined : () => openPin(sub.id, p.id)} />
            ))}
          </View>
        </Section>
      ) : null}

      {/* Tap an answer to correct it: its chips open right under it */}
      <Section title="At the trailhead">
        <View>
          {TRAILHEAD_QUESTIONS.map((q, i) => {
            const answer = fix.trailhead[q.key];
            const sent = sub.trailhead[q.key];
            const on = open === q.key;
            return (
              <View key={q.key} style={i > 0 && divider}>
                <Pressable
                  onPress={() => !published && setOpen(on ? null : q.key)}
                  disabled={published}
                  accessibilityRole="button"
                  accessibilityLabel={`${q.label}: ${answer ?? 'not answered'}${answer !== sent ? `, was ${sent ?? 'not answered'}` : ''}`}
                  accessibilityHint={published ? undefined : 'Correct it'}
                  accessibilityState={{ expanded: on }}
                  style={({ pressed }) => [styles.th, pressed && surveyStyles.pressed]}>
                  <Icon name={q.key} size={22} color={colors.ink} strokeWidth={1.7} />
                  <Text style={[styles.thValue, !answer && styles.none]}>{answer ?? 'Not answered'}</Text>
                  {answer !== sent ? <Text style={styles.was}>was {sent ?? 'blank'}</Text> : null}
                </Pressable>
                {on ? (
                  <Animated.View entering={FadeIn.duration(180)} style={styles.chips}>
                    <Chips
                      options={q.options}
                      value={answer}
                      label={q.question}
                      onChange={v => {
                        if (!v) return;
                        setFix(f => ({ ...f, trailhead: { ...f.trailhead, [q.key]: v } }));
                        setOpen(null);
                      }}
                    />
                  </Animated.View>
                ) : null}
              </View>
            );
          })}
        </View>
      </Section>

      {sub.note || fix.note ? (
        <Section title={`${name}’s note`} aside={(fix.note ?? '') !== (sub.note ?? '') ? 'Edited' : undefined}>
          <TextInput
            value={fix.note ?? ''}
            onChangeText={note => setFix(f => ({ ...f, note }))}
            editable={!published}
            multiline
            selectionColor={colors.selection}
            accessibilityLabel={`${name}’s note, fix any typos before publishing`}
            style={styles.note}
          />
        </Section>
      ) : null}

      <Section title={`Messages with ${name}`}>
        {conversation.length ? <Thread messages={conversation} mine="borp" theirName={name} /> : null}
        <Composer placeholder={`Message ${name}`} accessibilityLabel={`Message ${name}`} onSend={text => sendMessage(sub.id, 'borp', text)} />
      </Section>
    </SubScreen>
  );
}

const openPin = (id: string, pin: string) => router.push({ pathname: '/admin/survey/[id]/pin/[pin]', params: { id, pin } });

/** A pin as BORP sees it: what it says now, what it said when sent if BORP changed it, and its first photo
 *  as it'll be published (blurred, or "Left out"). */
function ReviewPinRow({ sub, pin, blurs, hidden, divider: line, onPress }: { sub: Submission; pin: Pin; blurs: Record<string, { x: number; y: number; r: number }[]>; hidden: string[]; divider: boolean; onPress?: () => void }) {
  const k = pin.kind ? pinKind(pin.kind) : undefined;
  const mark = pinMark(pin);
  const was = pinWas(sub, pin);
  const first = pin.photos[0];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Pin ${pin.n}, ${k?.label ?? 'voice pin'}, ${formatPinValue(pin)}${was ? `, was ${was}` : ''}`}
      accessibilityHint={onPress ? 'Correct it or blur its photos' : undefined}
      style={({ pressed }) => [styles.pin, line && divider, pressed && surveyStyles.pressed]}>
      <PinBubble icon={pinIcon(pin.kind)} hollow={!pin.kind} />
      <View style={styles.flex}>
        <Text style={styles.pinLabel} numberOfLines={1}>
          {k?.label ?? 'Voice pin'}
          <Text style={styles.pinMi}> · {pin.mi.toFixed(1)} mi</Text>
        </Text>
        <Text style={styles.pinValue} numberOfLines={1}>
          {formatPinValue(pin)}
          {mark === 'warn' && k?.fails ? <Text style={styles.navy}> · {k.fails}</Text> : null}
        </Text>
        {was ? (
          <Text style={styles.was} numberOfLines={1}>
            was {was}
          </Text>
        ) : null}
      </View>
      {first !== undefined ? <BlurredPhoto photo={first} blurs={blurs[photoKey(pin.id, 0)]} hidden={hidden.includes(photoKey(pin.id, 0))} width={64} radius={10} /> : null}
      {onPress ? <Icon name="next" size={16} color={colors.quaternary} strokeWidth={2} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  ctaRow: { flexDirection: 'row', gap: 10 },
  // The grey of the other secondary buttons (the soft variant is the welcome screen's, on navy)
  soft: { backgroundColor: colors.fill },
  map: { marginBottom: 4 },

  pin: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pinLabel: { fontSize: 15, fontWeight: '600', color: colors.ink },
  pinMi: { fontWeight: '400', color: colors.tertiary, fontVariant: ['tabular-nums'] },
  pinValue: { fontSize: 15, color: colors.secondary, marginTop: 2 },
  navy: { color: colors.navy, fontWeight: '500' },
  was: { fontSize: 13, color: colors.tertiary, marginTop: 2, fontVariant: ['tabular-nums'] },

  th: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 },
  thValue: { flex: 1, fontSize: 17, color: colors.ink },
  none: { color: colors.tertiary },
  chips: { paddingBottom: 16 },

  note: { minHeight: 96, padding: 14, borderRadius: 14, fontSize: 15, lineHeight: 21, color: colors.ink, textAlignVertical: 'top', backgroundColor: colors.fill, outlineWidth: 0, outlineColor: 'transparent' },
});
