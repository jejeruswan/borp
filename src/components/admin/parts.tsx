// Shared pieces for BORP's side of the app (src/app/(tabs)/review.tsx and src/app/admin/). Same system as the
// rest: rows with a picture first (the trail's map, the person's photo), a 17 semibold name, one 15 grey
// line; navy only for what needs BORP (a new reply, high priority). No boxes, no status hues. Hairlines
// between rows start under the name, past the picture, like the profile's lists.
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { ProfileAvatar } from '@/components/account/parts';
import { Chevron, ListRow } from '@/components/list';
import { formatWhen } from '@/components/survey/summary';
import { needsSurvey } from '@/components/trails/status';
import { TrailSnapshot } from '@/components/trails/trail-image';
import { type Person, shortName } from '@/data/people';
import { STATUS_LABEL, type Trail } from '@/data/trails';
import { useBorp } from '@/state/borp';
import { type Fix, type Submission, type SubmissionStatus, fixedOf, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors, trailColors, type } from '@/theme';

/* ---------- Names ---------- */

/** "Maya C.", or the email for someone who hasn't signed up yet. */
export function useNames() {
  const { person } = useBorp();
  return {
    short: (email: string) => {
      const p = person(email);
      return p ? shortName(p.name) : email;
    },
    full: (email: string) => person(email)?.name ?? email,
    first: (email: string) => person(email)?.name.split(' ')[0] ?? email,
  };
}

/** Everyone who surveyed it: "Maya C." or "Maya C. and Daniel O." */
export function useSurveyors() {
  const { short } = useNames();
  return (sub: Submission) => [sub.by, ...(sub.coBy ?? [])].map(short).join(' and ');
}

/* ---------- The queue ---------- */

/** What's waiting on BORP, in the order it shows on the Review tab. */
export function useQueue() {
  const { allSubmissions } = useSurvey();
  const { trails } = useTrails();
  const { people } = useBorp();
  const open = allSubmissions.filter(s => !s.mergedInto);
  const inReview = open.filter(s => s.status === 'review');
  // The same trail surveyed more than once, all waiting: merge before reviewing
  const byTrail = new Map<string, Submission[]>();
  for (const s of inReview) byTrail.set(s.trailId, [...(byTrail.get(s.trailId) ?? []), s]);
  const twice = [...byTrail.entries()].filter(([, subs]) => subs.length > 1).map(([trailId, subs]) => ({ trailId, subs: subs.sort((a, b) => a.sentAt - b.sentAt) }));
  const twiceIds = new Set(twice.flatMap(t => t.subs.map(s => s.id)));
  return {
    toReview: inReview.filter(s => !twiceIds.has(s.id)).sort((a, b) => a.sentAt - b.sentAt),
    twice,
    sentBack: open.filter(s => s.status === 'changes').sort((a, b) => lastActivity(b) - lastActivity(a)),
    newTrails: trails.filter(t => t.isNew).sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0)),
    requests: people.filter(p => p.request).sort((a, b) => b.request!.at - a.request!.at),
  };
}

/** The surveyor wrote last: BORP owes them an answer. */
export const awaitsBorp = (s: Submission) => s.messages?.at(-1)?.from === 'surveyor';
const lastActivity = (s: Submission) => s.messages?.at(-1)?.at ?? s.review?.at ?? s.sentAt;

/** What someone has done: how many surveys, how far, and when they last sent one (0 if never). */
export function useActivity() {
  const { allSubmissions } = useSurvey();
  return (p: Person) => {
    const theirs = allSubmissions.filter(s => s.by === p.email || s.coBy?.includes(p.email));
    return { surveys: theirs.length, lastSent: Math.max(0, ...theirs.map(s => s.sentAt)), miles: theirs.reduce((n, s) => n + s.miles, 0) };
  };
}

/** BORP's working copy of a survey and a way to change it; the copy is made on the first change. */
export function useFix(sub: Submission | undefined) {
  const { updateSubmission } = useSurvey();
  return {
    fix: sub ? fixedOf(sub) : undefined,
    setFix: (update: (f: Fix) => Fix) => sub && updateSubmission(sub.id, s => ({ ...s, fix: update(fixedOf(s)) })),
  };
}

/* ---------- Rows ---------- */

export function Thumb({ children, round }: { children: ReactNode; round?: boolean }) {
  return <View style={[styles.thumb, round && styles.round]}>{children}</View>;
}

type RowProps = {
  picture: ReactNode;
  title: string;
  /** One grey line; parts that need BORP can be navy (pass them as `accent`). */
  detail?: string;
  accent?: string;
  onPress: () => void;
  divider: boolean;
  /** Where the hairline starts, past the gutter: under the name by default (past a 56 picture). */
  dividerIndent?: number;
  accessibilityLabel?: string;
  /** Something at the end before the chevron, e.g. an Approve button. */
  end?: ReactNode;
  /** The buttons in `end`, again for VoiceOver: a button inside a row can't be reached on its own. */
  actions?: { name: string; label: string; onPress: () => void }[];
};

/** Picture, name, one line. The whole row opens it. */
export function AdminRow({ picture, title, detail, accent, onPress, divider, dividerIndent = TEXT_INDENT, accessibilityLabel, end, actions }: RowProps) {
  return (
    <ListRow
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, accent, detail].filter(Boolean).join(', ')}
      accessibilityActions={actions?.map(a => ({ name: a.name, label: a.label }))}
      onAccessibilityAction={e => actions?.find(a => a.name === e.nativeEvent.actionName)?.onPress()}
      divider={divider && 'inset'}
      dividerIndent={dividerIndent}>
      {picture}
      <View style={styles.flex}>
        <Text style={type.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {accent || detail ? (
          <Text style={styles.meta} numberOfLines={2}>
            {accent ? <Text style={styles.accent}>{accent}</Text> : null}
            {accent && detail ? ' · ' : ''}
            {detail}
          </Text>
        ) : null}
      </View>
      {end ?? <Chevron />}
    </ListRow>
  );
}

export const openReview = (id: string) => router.push({ pathname: '/admin/survey/[id]', params: { id } });

/** Where a survey stands, in the Review tab's words. */
export const SURVEY_STATUS: Record<Exclude<SubmissionStatus, 'waiting'>, string> = { review: 'Submitted', changes: 'Sent back', published: 'Published' };

/** A survey in BORP's lists: the trail's map, its name, who and when. */
/** `who` off on a volunteer's own page, where every row would repeat their name. `status` leads the line with where
 *  it stands, for lists that mix them (Review › Surveys); the pin count makes room for it. */
export function SurveyQueueRow({ sub, divider, who = true, status = false }: { sub: Submission; divider: boolean; who?: boolean; status?: boolean }) {
  const trail = useTrails().getTrail(sub.trailId);
  const surveyors = useSurveyors();
  if (!trail) return null;
  const pins = fixedOf(sub).pins.length;
  const reply = sub.status === 'changes' && awaitsBorp(sub);
  return (
    <AdminRow
      picture={
        <Thumb>
          <TrailSnapshot trail={trail} variant="thumb" />
        </Thumb>
      }
      title={trail.name}
      accent={reply ? 'New reply' : undefined}
      detail={[
        // "New reply" already says it was sent back
        status && !reply && sub.status !== 'waiting' && SURVEY_STATUS[sub.status],
        who && surveyors(sub),
        formatWhen(sub.status === 'changes' ? (sub.messages?.at(-1)?.at ?? sub.review?.at ?? sub.sentAt) : sub.sentAt),
        !status && sub.status !== 'changes' && `${pins} ${pins === 1 ? 'pin' : 'pins'}`,
      ]
        .filter(Boolean)
        .join(' · ')}
      onPress={() => openReview(sub.id)}
      divider={divider}
    />
  );
}

/** A trail in BORP's lists: its status word, then high priority and who it's assigned to. */
export function TrailAdminRow({ trail, divider, onPress, who = true }: { trail: Trail; divider: boolean; onPress?: () => void; who?: boolean }) {
  const { short } = useNames();
  const status = STATUS_LABEL[trail.status]; // no "New ·": the Trails page's New filter finds them
  const rest = [trail.priority && 'High priority', who && trail.assignee && short(trail.assignee)].filter(Boolean).join(' · ');
  return (
    <ListRow
      onPress={onPress ?? (() => router.push({ pathname: '/admin/trail/[id]', params: { id: trail.id } }))}
      accessibilityRole="button"
      accessibilityLabel={[trail.name, status, rest].filter(Boolean).join(', ')}
      divider={divider && 'inset'}
      dividerIndent={TEXT_INDENT}>
      <Thumb>
        <TrailSnapshot trail={trail} variant="thumb" />
      </Thumb>
      <View style={styles.flex}>
        <Text style={type.rowTitle} numberOfLines={1}>
          {trail.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          <Text style={needsSurvey(trail.status) ? styles.accent : undefined}>{status}</Text>
          {rest ? ` · ${rest}` : ''}
        </Text>
      </View>
      <Chevron />
    </ListRow>
  );
}

/** A person in BORP's lists: their photo, name and how active they are. */
export function PersonRow({ person, divider, detail, onPress, end, actions }: { person: Person; divider: boolean; detail: string; onPress: () => void; end?: ReactNode; actions?: RowProps['actions'] }) {
  return <AdminRow picture={<ProfileAvatar user={person} size={THUMB} />} title={person.name} detail={detail} onPress={onPress} divider={divider} end={end} actions={actions} />;
}

/** "BORP · 6 surveys · active Oct 26" */
export function useActivityLine() {
  const activity = useActivity();
  return (p: Person, withAffiliation = false) => {
    const a = activity(p);
    return [withAffiliation && p.affiliation === 'borp' && 'BORP', a.surveys ? `${a.surveys} ${a.surveys === 1 ? 'survey' : 'surveys'}` : 'No surveys yet', `active ${formatWhen(p.activeAt)}`].filter(Boolean).join(' · ');
  };
}

const THUMB = 56;
/** A row's picture plus the row's 14 gap: where the name starts. */
export const TEXT_INDENT = THUMB + 14;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  thumb: { width: THUMB, height: THUMB, borderRadius: 12, overflow: 'hidden', backgroundColor: trailColors.mapLand },
  round: { borderRadius: THUMB / 2 },
  meta: { ...type.rowDetail, marginTop: 2, fontVariant: ['tabular-nums'] },
  accent: { color: colors.navy },
});
