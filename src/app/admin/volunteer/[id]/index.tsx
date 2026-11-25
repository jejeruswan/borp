// One volunteer, as BORP sees them — not in Figma yet. Their photo and name, one line of what they've done,
// then the switch that makes them a BORP volunteer (or answers their request), the trails BORP asked them
// to survey (+ Assign a trail), and their surveys, to open in review.
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Group, ProfileAvatar, Row, SubScreen, SwitchRow } from '@/components/account/parts';
import { SurveyQueueRow, TrailAdminRow, useActivity } from '@/components/admin/parts';
import { Section } from '@/components/list';
import { surveyStyles } from '@/components/survey/parts';
import { useBorp } from '@/state/borp';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors, type } from '@/theme';

export default function VolunteerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { person, setAffiliation, decline } = useBorp();
  const { allSubmissions } = useSurvey();
  const { trails } = useTrails();
  const activity = useActivity();
  const p = person(id);

  if (!p) {
    return (
      <SubScreen title="Not found">
        <Text style={surveyStyles.meta}>They may have deleted their account.</Text>
      </SubScreen>
    );
  }

  const a = activity(p);
  const theirs = allSubmissions.filter(s => (s.by === p.email || s.coBy?.includes(p.email)) && !s.mergedInto).sort((x, y) => y.sentAt - x.sentAt);
  const assigned = trails.filter(t => t.assignee === p.email).sort((x, y) => Number(!!y.priority) - Number(!!x.priority));
  const since = p.affiliation === 'borp' && p.borpSince ? `BORP volunteer since ${p.borpSince}` : `Surveying since ${p.since}`;

  return (
    <SubScreen title={p.name} subtitle={[since, a.surveys ? `${a.surveys} ${a.surveys === 1 ? 'survey' : 'surveys'}` : '', a.miles ? `${a.miles.toFixed(1)} mi` : ''].filter(Boolean).join(' · ')}>
      <View style={styles.me}>
        <ProfileAvatar user={p} size={72} />
        <Text style={styles.email}>{p.email}</Text>
      </View>

      {p.request ? (
        <Section title="Wants to volunteer with BORP">
          {p.request.note ? <Text style={styles.quote}>“{p.request.note}”</Text> : null}
        </Section>
      ) : null}

      <Group>
        <SwitchRow icon="people" label="BORP volunteer" value={p.affiliation === 'borp'} onChange={on => setAffiliation(p.email, on ? 'borp' : 'public')} />
        {p.request ? <Row icon="x" label="Decline request" onPress={() => decline(p.email)} /> : null}
      </Group>

      <Section title="Trails to survey" variant="heading" gap={0}>
        {assigned.map((t, i) => (
          <TrailAdminRow key={t.id} trail={t} divider={i > 0} who={false} />
        ))}
        <Row icon="plus" label="Assign a trail" onPress={() => router.push({ pathname: '/admin/volunteer/[id]/assign', params: { id: p.email } })} />
      </Section>

      {theirs.length ? (
        <Section title="Surveys" variant="heading" gap={0}>
          {theirs.map((s, i) => (
            <SurveyQueueRow key={s.id} sub={s} divider={i > 0} who={!!s.coBy?.length} />
          ))}
        </Section>
      ) : null}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: -16 },
  email: { ...type.rowDetail, flex: 1 },
  quote: { fontSize: 17, lineHeight: 24, color: colors.ink },
});
