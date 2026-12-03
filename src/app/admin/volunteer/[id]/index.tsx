// One person, as BORP sees them — not in Figma yet. Their photo over their name (like Contacts), one line
// of what they've done, then how to reach them: the phone or email itself, which says what it is (no
// "Email" label, no second copy of the address beside the photo).
// - Asking to volunteer: how to reach them and their note, then Decline and Approve side by side at the
//   bottom. Nothing else yet: trails come once they're a volunteer.
// - Otherwise: the BORP volunteer switch (on to take them on, off once they no longer volunteer) over how
//   to reach them, the trails BORP asked them to survey (Assign a trail, its + in the pictures' column), and
//   their surveys, to open in review. Sections sit about 40 of white apart, like the profile.
import { Linking, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { Group, ProfileAvatar, Row, SubScreen, SwitchRow } from '@/components/account/parts';
import { AdminRow, SurveyQueueRow, TEXT_INDENT, TrailAdminRow, useActivity } from '@/components/admin/parts';
import { Section } from '@/components/list';
import { Icon } from '@/components/trails/icons';
import { surveyStyles } from '@/components/survey/parts';
import { Button } from '@/components/ui';
import type { Contact, Person } from '@/data/people';
import { useBorp } from '@/state/borp';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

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
  const asking = !!p.request;

  return (
    <SubScreen
      title={p.name}
      lead={<ProfileAvatar user={p} size={72} />}
      gap={asking ? 24 : 16}
      subtitle={[since, a.surveys ? `${a.surveys} ${a.surveys === 1 ? 'survey' : 'surveys'}` : '', a.miles ? `${a.miles.toFixed(1)} mi` : ''].filter(Boolean).join(' · ')}
      cta={
        asking ? (
          <View style={styles.ctaRow}>
            <Button label="Decline" variant="soft" size="large" onPress={() => decline(p.email)} accessibilityHint={`Says no to ${p.name}’s request`} style={{ ...styles.flex, ...styles.soft }} />
            <Button
              label="Approve"
              size="large"
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setAffiliation(p.email, 'borp');
              }}
              accessibilityHint={`Makes ${p.name} a BORP volunteer`}
              style={styles.flex}
            />
          </View>
        ) : undefined
      }>
      {asking ? (
        <>
          <Group>{reach(p)}</Group>
          {p.request?.note ? (
            <Section title="Their note">
              <Text style={styles.quote}>{p.request.note}</Text>
            </Section>
          ) : null}
        </>
      ) : (
        <>
          <Group>
            <SwitchRow label="BORP volunteer" value={p.affiliation === 'borp'} onChange={on => setAffiliation(p.email, on ? 'borp' : 'public')} />
            {reach(p)}
          </Group>

          <Section title="Trails to survey" variant="heading" gap={0}>
            {assigned.map((t, i) => (
              <TrailAdminRow key={t.id} trail={t} divider={i > 0} who={false} />
            ))}
            <AdminRow
              picture={
                <View style={styles.plus}>
                  <Icon name="plus" size={24} color={colors.ink} strokeWidth={1.8} />
                </View>
              }
              title="Assign a trail"
              onPress={() => router.push({ pathname: '/admin/volunteer/[id]/assign', params: { id: p.email } })}
              divider={assigned.length > 0}
              dividerIndent={TEXT_INDENT}
            />
          </Section>

          {theirs.length ? (
            <Section title="Surveys" variant="heading" gap={0}>
              {theirs.map((s, i) => (
                <SurveyQueueRow key={s.id} sub={s} divider={i > 0} who={!!s.coBy?.length} />
              ))}
            </Section>
          ) : null}
        </>
      )}
    </SubScreen>
  );
}

/** The way they asked to be reached first, then their account's email if it's another. */
function reach(p: Person) {
  const ways = [p.contact, { method: 'email' as const, value: p.email }].filter((c): c is Contact => !!c);
  return ways.filter((c, i) => ways.findIndex(w => w.value === c.value) === i).map(c => <ContactRow key={c.value} contact={c} />);
}

/** "(510) 555-0142 ›": the number or address says what it is. Tap to call or write. */
function ContactRow({ contact, divider }: { contact: Contact; divider?: boolean }) {
  const phone = contact.method === 'phone';
  return (
    <Row
      label={contact.value}
      divider={divider}
      onPress={() => Linking.openURL(phone ? `tel:${contact.value.replace(/[^\d+]/g, '')}` : `mailto:${contact.value}`)}
      accessibilityHint={phone ? 'Calls them' : 'Writes them an email'}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  ctaRow: { flexDirection: 'row', gap: 10 },
  soft: { backgroundColor: colors.fill },
  plus: { width: 56, alignItems: 'center' },
  quote: { fontSize: 17, lineHeight: 24, color: colors.ink },
});
