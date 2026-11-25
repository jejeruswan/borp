// Two surveys of one trail, merged into one — BORP's side, not in Figma yet. Only what they disagree on is
// asked: a trailhead answer they gave differently, or a spot both pinned with different readings. Each is
// two rows, one per surveyor (their photo, what they found, their photo of it), and BORP picks one, like
// choosing between two versions. Everything they agree on, and the pins only one of them dropped, is kept
// without asking (one line says how many). Merge fills up as the picks come in, then opens the merged survey
// to review as usual; both surveyors are credited and both see it published.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { ProfileAvatar, SubScreen } from '@/components/account/parts';
import { BlurredPhoto } from '@/components/admin/blurred-photo';
import { useNames } from '@/components/admin/parts';
import { Section, divider } from '@/components/list';
import { surveyStyles } from '@/components/survey/parts';
import { PinBubble } from '@/components/survey/session-map';
import { formatWhen } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { Button } from '@/components/ui';
import { mergeSurveys, pairPins, trailheadConflicts } from '@/data/review';
import { formatPinValue, pinIcon, pinKind, pinMark } from '@/data/survey';
import type { TrailheadKey } from '@/data/trails';
import { useBorp } from '@/state/borp';
import { type Photo, type Submission, fixedOf, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

type Side = 'a' | 'b';

export default function MergeScreen() {
  const { trail: trailId } = useLocalSearchParams<{ trail: string }>();
  const { allSubmissions, updateSubmission } = useSurvey();
  const trail = useTrails().getTrail(trailId);
  const { short } = useNames();
  const [pinPicks, setPinPicks] = useState<Record<string, Side>>({});
  const [thPicks, setThPicks] = useState<Partial<Record<TrailheadKey, Side>>>({});
  const subs = allSubmissions.filter(s => s.trailId === trailId && s.status === 'review' && !s.mergedInto).sort((x, y) => x.sentAt - y.sentAt);

  if (!trail || subs.length < 2) {
    return (
      <SubScreen title="Nothing to merge">
        <Text style={surveyStyles.meta}>Only one survey of this trail is waiting.</Text>
      </SubScreen>
    );
  }

  const [a, b] = subs;
  const fa = fixedOf(a);
  const fb = fixedOf(b);
  const { pairs, onlyA, onlyB } = pairPins(fa.pins, fb.pins, trail.miles);
  const pinConflicts = pairs.filter(p => !p.same);
  const thConflicts = trailheadConflicts(fa.trailhead, fb.trailhead);
  const total = pinConflicts.length + thConflicts.length;
  const picked = pinConflicts.filter(p => pinPicks[p.a.id]).length + thConflicts.filter(q => thPicks[q.key]).length;
  const kept = pairs.length - pinConflicts.length + onlyA.length + onlyB.length;

  const merge = () => {
    const fix = mergeSurveys(
      a,
      b,
      {
        pins: pinPicks,
        trailhead: Object.fromEntries(thConflicts.map(q => [q.key, (thPicks[q.key] === 'b' ? fb : fa).trailhead[q.key]])),
      },
      trail.miles,
    );
    updateSubmission(a.id, s => ({ ...s, fix, coBy: [...new Set([...(s.coBy ?? []), b.by])] }));
    updateSubmission(b.id, s => ({ ...s, mergedInto: a.id }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace({ pathname: '/admin/survey/[id]', params: { id: a.id } });
  };

  return (
    <SubScreen
      title="Merge surveys"
      subtitle={trail.name}
      cta={
        <Button
          label={picked < total ? `${picked} of ${total} picked` : 'Merge'}
          size="large"
          disabled={picked < total}
          progress={total ? picked / total : undefined}
          onPress={merge}
          accessibilityHint={picked < total ? 'Pick one answer for each difference first' : 'Makes one survey to review, crediting both'}
        />
      }>
      <View>
        <Who sub={a} first />
        <Who sub={b} />
      </View>

      {thConflicts.length ? (
        <Section title="At the trailhead">
          {thConflicts.map((q, i) => (
            <View key={q.key} style={[styles.group, i > 0 && divider]}>
              <View style={styles.groupHead}>
                <Icon name={q.key} size={20} color={colors.ink} strokeWidth={1.7} />
                <Text style={styles.groupTitle}>{q.label}</Text>
              </View>
              {(['a', 'b'] as const).map(side => (
                <Choice
                  key={side}
                  sub={side === 'a' ? a : b}
                  label={(side === 'a' ? fa : fb).trailhead[q.key] ?? ''}
                  on={thPicks[q.key] === side}
                  onPress={() => setThPicks(p => ({ ...p, [q.key]: side }))}
                  spoken={`${q.label}: ${short((side === 'a' ? a : b).by)} said ${(side === 'a' ? fa : fb).trailhead[q.key]}`}
                />
              ))}
            </View>
          ))}
        </Section>
      ) : null}

      {pinConflicts.length ? (
        <Section title="Pins">
          {pinConflicts.map((pr, i) => {
            const k = pinKind(pr.a.kind!);
            return (
              <View key={pr.a.id} style={[styles.group, i > 0 && divider]}>
                <View style={styles.groupHead}>
                  <PinBubble icon={pinIcon(pr.a.kind)} size={28} />
                  <Text style={styles.groupTitle}>
                    {k.label}
                    <Text style={styles.groupMi}> · {pr.a.mi.toFixed(1)} mi</Text>
                  </Text>
                </View>
                {(['a', 'b'] as const).map(side => {
                  const pin = side === 'a' ? pr.a : pr.b;
                  const owner = side === 'a' ? a : b;
                  const fails = pinMark(pin) === 'warn' ? k.fails : undefined;
                  return (
                    <Choice
                      key={side}
                      sub={owner}
                      label={formatPinValue(pin)}
                      detail={fails}
                      photo={pin.photos[0]}
                      on={pinPicks[pr.a.id] === side}
                      onPress={() => setPinPicks(p => ({ ...p, [pr.a.id]: side }))}
                      spoken={`${k.label}: ${short(owner.by)} found ${formatPinValue(pin)}${fails ? `, ${fails}` : ''}`}
                    />
                  );
                })}
              </View>
            );
          })}
        </Section>
      ) : null}

      {kept ? <Text style={styles.kept}>{kept === 1 ? '1 other pin is kept' : `${kept} other pins are kept`}, and both notes.</Text> : null}
    </SubScreen>
  );
}

/** Who surveyed it, when, and how much they pinned. */
function Who({ sub, first }: { sub: Submission; first?: boolean }) {
  const { person } = useBorp();
  const p = person(sub.by);
  return (
    <View style={[styles.who, !first && divider]} accessible accessibilityLabel={`${p?.name ?? sub.by}, sent ${formatWhen(sub.sentAt)}, ${fixedOf(sub).pins.length} pins`}>
      <ProfileAvatar user={p ?? { name: sub.by }} size={44} />
      <View style={styles.flex}>
        <Text style={styles.whoName}>{p?.name ?? sub.by}</Text>
        {/* Whether they're one of BORP's own helps decide between two readings */}
        <Text style={styles.whoMeta}>{[p?.affiliation === 'borp' && 'BORP volunteer', formatWhen(sub.sentAt), `${fixedOf(sub).pins.length} pins`].filter(Boolean).join(' · ')}</Text>
      </View>
    </View>
  );
}

/** One surveyor's version: their photo, what they found, its photo if they took one; a check once picked. */
function Choice({ sub, label, detail, photo, on, onPress, spoken }: { sub: Submission; label: string; detail?: string; photo?: Photo; on: boolean; onPress: () => void; spoken: string }) {
  const { person } = useBorp();
  const p = person(sub.by);
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={spoken} style={({ pressed }) => [styles.choice, on && styles.choiceOn, pressed && styles.choicePressed]}>
      <ProfileAvatar user={p ?? { name: sub.by }} size={28} />
      <View style={styles.flex}>
        <Text style={styles.choiceText}>{label}</Text>
        {detail ? <Text style={styles.choiceDetail}>{detail}</Text> : null}
      </View>
      {photo !== undefined ? <BlurredPhoto photo={photo} width={56} radius={8} /> : null}
      <View style={[styles.radio, on && styles.radioOn]}>{on ? <Icon name="check" size={14} color={colors.white} strokeWidth={2.8} /> : null}</View>
    </Pressable>
  );
}

const RADIO = 24;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  whoName: { fontSize: 17, fontWeight: '600', color: colors.ink },
  whoMeta: { fontSize: 15, color: colors.secondary, marginTop: 2 },

  group: { gap: 8, paddingVertical: 16 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  groupTitle: { fontSize: 17, fontWeight: '600', color: colors.ink },
  groupMi: { fontWeight: '400', color: colors.tertiary, fontVariant: ['tabular-nums'] },

  // A big tap target, filled like a chip; picked = the chip's darker grey plus a black check
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.fill },
  choiceOn: { backgroundColor: colors.previous },
  choicePressed: { backgroundColor: colors.pressed },
  choiceText: { fontSize: 17, color: colors.ink, fontVariant: ['tabular-nums'] },
  choiceDetail: { fontSize: 13, fontWeight: '500', color: colors.navy, marginTop: 2 },
  radio: { width: RADIO, height: RADIO, borderRadius: RADIO / 2, borderWidth: 1.5, borderColor: colors.quaternary, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.ink, borderColor: colors.ink },

  kept: { fontSize: 15, color: colors.secondary, marginTop: -12 },
});
