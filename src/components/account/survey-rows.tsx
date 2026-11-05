// Your surveys as rows: the trail's map thumb, its name, then the status as the last line (Airbnb-style).
// The profile shows the first few; the Surveys page shows them all, in the same order.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { GUTTER } from '@/components/account/parts';
import { SUBMISSION_LABEL, formatWhen, submissionNeedsYou } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { PillButton } from '@/components/ui';
import { type Submission, formatElapsed, useElapsed, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors, trailColors } from '@/theme';

export const openSurvey = (id: string) => router.push({ pathname: '/account/survey/[id]', params: { id } });

/** What needs you first (one BORP sent back), then newest first. */
export const sortSurveys = (subs: Submission[]) =>
  [...subs].sort((a, b) => Number(submissionNeedsYou(b.status)) - Number(submissionNeedsYou(a.status)) || b.sentAt - a.sentAt);

/** The paused survey, so it's easy to pick back up. */
export function InProgress({ trailId }: { trailId: string }) {
  const trail = useTrails().getTrail(trailId);
  const { session } = useSurvey();
  const elapsed = useElapsed(session);
  if (!trail || !session) return null;
  const resume = () => {
    router.push({ pathname: '/trail/[id]', params: { id: trail.id } });
    router.push({ pathname: '/survey/[id]/session', params: { id: trail.id } });
  };
  const pins = session.pins.length;
  return (
    <View style={styles.row}>
      <Thumb>
        <TrailSnapshot trail={trail} variant="thumb" />
      </Thumb>
      <View style={styles.flex} accessible accessibilityLabel={`Paused at ${formatElapsed(elapsed)}, ${trail.name}, ${pins} ${pins === 1 ? 'pin' : 'pins'}`}>
        <Text style={styles.name} numberOfLines={1}>
          {trail.name}
        </Text>
        <Text style={styles.meta}>Paused · {formatElapsed(elapsed)}</Text>
      </View>
      <PillButton label="Resume" onPress={resume} accessibilityLabel={`Resume survey of ${trail.name}`} style={styles.resume} />
    </View>
  );
}

/** The trail, then its status as the last line. One BORP sent back says so in navy, with the start of
 *  their note under it instead of the date. */
export function SurveyRow({ sub, divider }: { sub: Submission; divider: boolean }) {
  const trail = useTrails().getTrail(sub.trailId);
  if (!trail) return null;
  const note = submissionNeedsYou(sub.status) ? sub.review?.note : undefined;
  return (
    <Pressable
      onPress={() => openSurvey(sub.id)}
      accessibilityRole="button"
      accessibilityLabel={`${trail.name}, ${SUBMISSION_LABEL[sub.status]}, ${note ? `BORP says: ${note}` : formatWhen(sub.sentAt)}`}
      style={({ pressed }) => [styles.row, styles.rowTop, divider && styles.divider, pressed && styles.pressed]}>
      <Thumb>
        <TrailSnapshot trail={trail} variant="thumb" />
      </Thumb>
      <View style={styles.flex}>
        <Text style={styles.name} numberOfLines={1}>
          {trail.name}
        </Text>
        {note ? (
          <>
            <Text style={[styles.meta, styles.needsYou]}>{SUBMISSION_LABEL[sub.status]}</Text>
            <Text style={styles.meta} numberOfLines={2}>
              “{note}”
            </Text>
          </>
        ) : (
          <Text style={styles.meta} numberOfLines={1}>
            {SUBMISSION_LABEL[sub.status]} · {formatWhen(sub.sentAt)}
          </Text>
        )}
      </View>
      <View style={styles.chevron}>
        <Icon name="next" size={16} color={colors.quaternary} strokeWidth={2} />
      </View>
    </Pressable>
  );
}

function Thumb({ children }: { children: ReactNode }) {
  return <View style={styles.thumb}>{children}</View>;
}

const THUMB = 64;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Full-bleed so the pressed highlight runs edge to edge, like the Trails list
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, marginHorizontal: -GUTTER, paddingHorizontal: GUTTER },
  // A note can run the text past the thumb; pin both to the top so the thumb doesn't float in the middle
  rowTop: { alignItems: 'flex-start' },
  chevron: { alignSelf: 'center' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  pressed: { backgroundColor: colors.fill },
  thumb: { width: THUMB, height: THUMB, borderRadius: 14, overflow: 'hidden', backgroundColor: trailColors.mapLand },
  name: { fontSize: 17, lineHeight: 22, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 15, lineHeight: 20, color: colors.secondary, marginTop: 2, fontVariant: ['tabular-nums'] },
  needsYou: { color: colors.navy },
  resume: { height: 40, paddingHorizontal: 16, borderRadius: 20 },
});
