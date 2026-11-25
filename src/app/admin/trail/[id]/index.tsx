// One trail, managed by BORP — not in Figma yet. In the order it gets used:
//   - New ones people added: who added it and their note, then the details to fix (a sloppy name, a
//     missing park), Confirm at the bottom. Or "Same as another trail" when it's a duplicate: the trails
//     close by, tap the real one and this one goes (its surveys and assignment move over).
//   - Status: Not surveyed / Resurvey due / Up to date, as chips. Publishing a survey sets it too.
//   - High priority, and who it's assigned to: their volunteer sees it at the top of their profile.
//   - Its surveys, to open in review. Remove at the end.
import { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { Group, Row, SubScreen, SwitchRow } from '@/components/account/parts';
import { SurveyQueueRow, TrailAdminRow, useNames } from '@/components/admin/parts';
import { Section } from '@/components/list';
import { Chips, surveyStyles } from '@/components/survey/parts';
import { formatWhen } from '@/components/survey/summary';
import { Button, Field } from '@/components/ui';
import { STATUS_LABEL, type TrailStatus } from '@/data/trails';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

const STATUSES: TrailStatus[] = ['never', 'due', 'current'];

function confirm(title: string, message: string, action: string, onConfirm: () => void) {
  if (Platform.OS === 'web') return onConfirm();
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}

/** Miles between two points, near enough for "close by". */
const milesApart = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot((a.lat - b.lat) * 69, (a.lng - b.lng) * 54.6);

export default function AdminTrailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trails, getTrail, updateTrail, removeTrail } = useTrails();
  const { allSubmissions, updateSubmission } = useSurvey();
  const { full, short } = useNames();
  const trail = getTrail(id);
  const [form, setForm] = useState(() => ({ name: trail?.name ?? '', park: trail?.park ?? '', city: trail?.city ?? '', county: trail?.county ?? '' }));
  const [sameAs, setSameAs] = useState(false);

  if (!trail) {
    return (
      <SubScreen title="Trail removed">
        <Text style={surveyStyles.meta}>It’s no longer on the list.</Text>
      </SubScreen>
    );
  }

  const set = (key: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [key]: v }));
  const dirty = form.name.trim() !== trail.name || form.park.trim() !== trail.park || form.city.trim() !== trail.city || form.county.trim() !== trail.county;
  const ready = !!form.name.trim() && !!form.city.trim();
  const surveys = allSubmissions.filter(s => s.trailId === trail.id && !s.mergedInto).sort((a, b) => b.sentAt - a.sentAt);
  const nearby = trails
    .filter(t => t.id !== trail.id && !t.isNew)
    .map(t => ({ t, mi: milesApart(t, trail) }))
    .sort((a, b) => a.mi - b.mi)
    .slice(0, 3);

  const save = () => {
    updateTrail(trail.id, { name: form.name.trim(), park: form.park.trim(), city: form.city.trim(), county: form.county.trim(), ...(trail.isNew && { isNew: false }) });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (trail.isNew) router.back();
  };
  // A duplicate: its surveys and assignment go to the real one, then it leaves the list
  const foldInto = (targetId: string) => {
    const target = getTrail(targetId)!;
    confirm(`Same as ${target.name}?`, `${trail.name} comes off the list. Anything on it moves to ${target.name}.`, 'Merge', () => {
      for (const s of surveys) updateSubmission(s.id, x => ({ ...x, trailId: target.id }));
      if (trail.assignee && !target.assignee) updateTrail(target.id, { assignee: trail.assignee });
      removeTrail(trail.id);
      router.replace({ pathname: '/admin/trail/[id]', params: { id: target.id } });
    });
  };
  const remove = () =>
    confirm(`Remove ${trail.name}?`, 'It comes off the list for everyone.', 'Remove', () => {
      removeTrail(trail.id);
      router.back();
    });

  return (
    <SubScreen
      title={trail.name}
      subtitle={[trail.park, trail.city].filter(Boolean).join(' · ')}
      cta={
        trail.isNew ? (
          <Button label="Confirm trail" size="large" disabled={!ready} onPress={save} accessibilityHint="Adds it to the list for everyone, with these details" />
        ) : dirty ? (
          <Button label="Save" size="large" disabled={!ready} onPress={save} />
        ) : undefined
      }>
      {trail.isNew ? (
        <Section title={[trail.addedBy && `Added by ${full(trail.addedBy)}`, trail.addedAt && formatWhen(trail.addedAt)].filter(Boolean).join(' · ')}>
          {trail.addedNotes ? <Text style={styles.quote}>“{trail.addedNotes}”</Text> : null}
        </Section>
      ) : null}

      <View style={styles.fields}>
        <Field label="Name" value={form.name} onChangeText={set('name')} autoCapitalize="words" />
        <Field label="Park" value={form.park} onChangeText={set('park')} autoCapitalize="words" />
        <View style={styles.pair}>
          <Field label="City" value={form.city} onChangeText={set('city')} autoCapitalize="words" containerStyle={styles.flex} />
          <Field label="County" value={form.county} onChangeText={set('county')} autoCapitalize="words" containerStyle={styles.flex} />
        </View>
      </View>

      {trail.isNew ? (
        <Section title="Same as another trail?" onPress={() => setSameAs(s => !s)} accessibilityHint="Shows the trails close by">
          {sameAs ? (
            <View>
              {nearby.map(({ t, mi }, i) => (
                <TrailAdminRow key={t.id} trail={t} divider={i > 0} onPress={() => foldInto(t.id)} />
              ))}
              <Text style={styles.near}>Closest first{nearby[0] ? ` · ${nearby[0].mi < 0.1 ? 'under 0.1' : nearby[0].mi.toFixed(1)} mi to the nearest` : ''}</Text>
            </View>
          ) : null}
        </Section>
      ) : (
        <Section title="Status" gap={12}>
          <Chips options={STATUSES.map(s => STATUS_LABEL[s])} value={STATUS_LABEL[trail.status]} label="Survey status" onChange={v => v && updateTrail(trail.id, { status: STATUSES.find(s => STATUS_LABEL[s] === v)! })} />
        </Section>
      )}

      <Group title="Who surveys it">
        <SwitchRow icon="flag" label="High priority" detail="First on its volunteer’s profile" value={!!trail.priority} onChange={v => updateTrail(trail.id, { priority: v })} />
        <Row
          icon="person"
          label="Assigned to"
          value={trail.assignee ? short(trail.assignee) : 'Nobody'}
          onPress={() => router.push({ pathname: '/admin/trail/[id]/assign', params: { id: trail.id } })}
        />
      </Group>

      {surveys.length ? (
        <Section title="Surveys" gap={0}>
          {surveys.map((s, i) => (
            <SurveyQueueRow key={s.id} sub={s} divider={i > 0} />
          ))}
        </Section>
      ) : null}

      <Group>
        <Row icon="trash" label="Remove trail" destructive onPress={remove} />
      </Group>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  quote: { fontSize: 17, lineHeight: 24, color: colors.ink },
  fields: { gap: 16 },
  pair: { flexDirection: 'row', gap: 10 },
  near: { fontSize: 13, color: colors.tertiary, paddingTop: 8 },
});
