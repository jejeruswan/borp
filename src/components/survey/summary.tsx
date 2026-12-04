// What a finished survey looks like, shared by Review and send (src/app/survey/[id]/review.tsx), the Sent
// screen and a survey opened from the profile. Not in Figma yet; styled like the trail details screen.
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Pressable as GesturePressable } from 'react-native-gesture-handler';

import { SwipeToDelete } from '@/components/list';
import { Icon } from '@/components/trails/icons';
import { formatPinValue, pinIcon, pinKind, pinMark } from '@/data/survey';
import type { Pin, SubmissionStatus } from '@/state/survey';
import { colors } from '@/theme';
import { surveyStyles } from './parts';
import { PinBubble } from './session-map';

/* ---------- Dates ---------- */

/** Today, Yesterday, Oct 19, or Apr 27, 2025 for other years */
export function formatWhen(ms: number) {
  const d = new Date(ms);
  const now = new Date();
  const days = Math.round((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }) });
}

/* ---------- Stats ---------- */

export type Stat = { value: string; unit?: string; label: string };

/** Big number, small unit, quiet caption under it, like the trail page readings. No boxes or dividers. */
export function Stats({ items }: { items: Stat[] }) {
  return (
    <View style={styles.stats}>
      {items.map(s => (
        <View key={s.label} style={styles.stat} accessible accessibilityLabel={`${s.label}: ${s.value}${s.unit ? ` ${s.unit}` : ''}`}>
          <Text style={styles.statValue} numberOfLines={1}>
            {s.value}
            {s.unit ? <Text style={styles.statUnit}> {s.unit}</Text> : null}
          </Text>
          <Text style={styles.statLabel}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
}

/* ---------- Pins ---------- */

/** The bubbles' column (a 32 bubble plus its rim) and where a pin row's words start, so lists that sit beside
 *  pin rows (a sent survey's trailhead answers) line up with them. */
export const PIN_COLUMN = 35;
export const PIN_TEXT_X = PIN_COLUMN + 12;

/** The pin as it looks on the map, small; hollow for a voice pin that still needs details. */
export function PinBadge({ pin }: { pin: Pin }) {
  return <PinBubble icon={pinIcon(pin.kind)} hollow={!pin.kind} />;
}

/** `divider="inset"` starts the hairline under the words, past the bubble, like iOS lists, the trail page's spots
 *  and the profile (a sent survey). `true` runs it across, as the session sheet's other lists still do. */
/** `onDelete`: swipe the row left for Delete, like Mail (VoiceOver gets it as an action). The pins stay in the
 *  order you dropped them, which is the order along the trail, so there's no reordering. */
export function PinRow({ pin, divider, onPress, onDelete }: { pin: Pin; divider?: boolean | 'inset'; onPress?: () => void; onDelete?: () => void }) {
  const k = pin.kind ? pinKind(pin.kind) : undefined;
  const mark = pinMark(pin);
  // The photo shows itself at the end of the row; only voice notes need words, and not on a voice pin,
  // whose mic badge already says it
  const photo = pin.photos[0];
  const photos = pin.photos.length ? `, ${pin.photos.length} photo${pin.photos.length > 1 ? 's' : ''}` : '';
  const media = k && pin.voice.length ? `${pin.voice.length} voice` : '';
  // In a swipeable row, gesture handler's own Pressable, so a swipe never counts as a tap
  const Press = onDelete ? GesturePressable : Pressable;
  const row = (
    <Press
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityActions={onDelete ? [{ name: 'delete', label: 'Delete' }] : undefined}
      onAccessibilityAction={e => e.nativeEvent.actionName === 'delete' && onDelete?.()}
      accessibilityLabel={`Pin ${pin.n}, ${k?.label ?? 'voice pin'}, ${formatPinValue(pin)}${mark === 'warn' ? ', outside the guideline' : ''}${photos}`}
      accessibilityHint={onPress ? 'Opens it on the map' : undefined}
      style={({ pressed }) => [styles.row, divider === true && styles.rowDivider, pressed && surveyStyles.pressed]}>
      {divider === 'inset' ? <View style={styles.rowDividerInset} /> : null}
      <PinBadge pin={pin} />
      <View style={styles.flex}>
        <Text style={styles.rowLabel} numberOfLines={1}>
          {k?.label ?? 'Voice pin'}
          <Text style={styles.rowMi}> · {pin.mi.toFixed(1)} mi</Text>
        </Text>
        <Text style={[styles.rowValue, !k && styles.rowNeeds]} numberOfLines={1}>
          {formatPinValue(pin)}
          {/* Outside the guideline: say how, in navy, rather than a warning glyph */}
          {mark === 'warn' && k?.fails ? <Text style={styles.rowNeeds}> · {k.fails}</Text> : null}
          {media ? ` · ${media}` : ''}
        </Text>
      </View>
      {photo !== undefined ? <Image source={typeof photo === 'string' ? { uri: photo } : photo} style={styles.rowPhoto} accessibilityIgnoresInvertColors /> : null}
      {onPress ? <Icon name="next" size={16} color={colors.quaternary} strokeWidth={2} /> : null}
    </Press>
  );
  return onDelete ? <SwipeToDelete onDelete={onDelete}>{row}</SwipeToDelete> : row;
}

/* ---------- Submission status ---------- */

export const SUBMISSION_LABEL: Record<SubmissionStatus, string> = {
  waiting: 'Waiting for signal',
  review: 'In review',
  changes: 'Changes requested',
  published: 'Published',
};

/** Only "Changes requested" needs you, so only it gets the navy accent; the rest recede to grey. */
export const submissionNeedsYou = (status: SubmissionStatus) => status === 'changes';

/* ---------- What happens next ---------- */

type StepState = 'done' | 'now' | 'warn' | 'next';

/** Sent → BORP reviews it → On Access California, with where this survey is. BORP's note, if they wrote
 *  one, hangs off the step it came with, as a message: it's a person talking, so it gets a bubble. The
 *  conversation that follows (`thread`: replies, a reply field) carries on right under it. */
export function NextSteps({ status, sentAt, reviewedAt, note, thread }: { status: SubmissionStatus; sentAt: number; reviewedAt?: number; note?: string; thread?: ReactNode }) {
  const steps: { title: string; detail: string; state: StepState; note?: string }[] = [
    status === 'waiting'
      ? { title: 'Waiting for signal', detail: 'Sends by itself. You can close the app.', state: 'now' }
      : { title: 'Sent to BORP', detail: formatWhen(sentAt), state: 'done' },
    status === 'changes'
      ? { title: 'BORP asked for a change', detail: reviewedAt ? formatWhen(reviewedAt) : 'See their note', state: 'warn', note }
      : status === 'published'
        ? { title: 'Reviewed by BORP', detail: reviewedAt ? formatWhen(reviewedAt) : 'Approved', state: 'done', note }
        : { title: 'BORP reviews it', detail: 'Usually within a week', state: status === 'review' ? 'now' : 'next' },
    status === 'published'
      ? { title: 'On Access California', detail: 'Anyone planning a visit can see it', state: 'done' }
      : { title: 'Published on Access California', detail: 'Once approved, the trail page updates', state: 'next' },
  ];
  return (
    <View>
      {steps.map((s, i) => (
        <View key={s.title} style={styles.step} accessible accessibilityLabel={`${s.title}. ${s.detail}${s.state === 'done' ? ', done' : s.state === 'now' ? ', in progress' : ''}${s.note ? `. BORP says: ${s.note}` : ''}`}>
          <View style={styles.rail}>
            {/* Done and needs-you share the black dot; the glyph (check or "!") tells them apart, at one weight */}
            <View style={[styles.dot, (s.state === 'done' || s.state === 'warn') && styles.dotDone, s.state === 'now' && styles.dotNow]}>
              {s.state === 'done' || s.state === 'warn' ? <Icon name={s.state === 'done' ? 'check' : 'exclaim'} size={12} color={colors.white} strokeWidth={2.6} /> : null}
            </View>
            {i < steps.length - 1 ? <View style={[styles.line, s.state === 'done' && styles.lineDone]} /> : null}
          </View>
          <View style={[styles.stepBody, i === steps.length - 1 && styles.stepBodyLast]}>
            <Text style={[styles.stepTitle, s.state === 'next' && styles.stepTitleNext]}>{s.title}</Text>
            <Text style={surveyStyles.faint}>{s.detail}</Text>
            {s.note ? (
              <View style={styles.bubble}>
                <Text style={styles.bubbleText}>{s.note}</Text>
              </View>
            ) : null}
            {s.note && thread ? <View style={styles.thread}>{thread}</View> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const DOT = 20;

const styles = StyleSheet.create({
  flex: { flex: 1 },

  stats: { flexDirection: 'row' },
  stat: { flex: 1, gap: 2 },
  statValue: { fontSize: 26, lineHeight: 32, fontWeight: '600', letterSpacing: -0.4, color: colors.ink, fontVariant: ['tabular-nums'] },
  statUnit: { fontSize: 15, fontWeight: '500', letterSpacing: 0, color: colors.tertiary },
  statLabel: { fontSize: 13, color: colors.tertiary },

  row: { flexDirection: 'row', alignItems: 'center', gap: PIN_TEXT_X - PIN_COLUMN, paddingVertical: 12 },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  rowDividerInset: { position: 'absolute', top: 0, left: PIN_TEXT_X, right: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  rowLabel: { fontSize: 15, fontWeight: '600', color: colors.ink },
  rowMi: { fontWeight: '400', color: colors.tertiary, fontVariant: ['tabular-nums'] },
  rowValue: { fontSize: 15, color: colors.secondary, marginTop: 2 },
  rowNeeds: { color: colors.navy, fontWeight: '500' },
  rowPhoto: { width: 52, height: 52, borderRadius: 10, backgroundColor: colors.fill },


  step: { flexDirection: 'row', gap: 14 },
  rail: { width: DOT, alignItems: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 1.5, borderColor: colors.quaternary, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: colors.ink, borderColor: colors.ink },
  dotNow: { borderColor: colors.ink, borderWidth: 6 },
  line: { flex: 1, width: 1.5, marginVertical: 3, backgroundColor: colors.hairline },
  lineDone: { backgroundColor: colors.ink },
  stepBody: { flex: 1, gap: 3, paddingBottom: 20 },
  // The last step ends like a row (no rail under it), so the next section is ~40 of white away, not ~65
  stepBodyLast: { paddingBottom: 14 },
  stepTitle: { fontSize: 17, fontWeight: '600', color: colors.ink },
  stepTitleNext: { color: colors.tertiary },
  // Message bubble, tail corner top-left toward the step it answers (Messages / Airbnb inbox)
  bubble: { alignSelf: 'flex-start', marginTop: 10, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 20, borderTopLeftRadius: 6, backgroundColor: colors.fill },
  bubbleText: { fontSize: 15, lineHeight: 21, color: colors.ink },
  thread: { marginTop: 12, gap: 12 },
});
