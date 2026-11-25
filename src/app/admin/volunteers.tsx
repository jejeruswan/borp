// Volunteers — BORP's side, not in Figma yet. BORP's own volunteers, or everyone who surveys, most active
// first (surveys in the last year, then how recently they were around), so the people really doing it rise
// to the top. People asking to volunteer with BORP come first, each with Approve right on the row and an ×
// to decline. Tap anyone for their page: their surveys, their trails, and the BORP volunteer switch.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { PersonRow, useActivity, useActivityLine } from '@/components/admin/parts';
import { Section } from '@/components/list';
import { XSmall } from '@/components/icons';
import { formatWhen } from '@/components/survey/summary';
import { Segmented } from '@/components/trails/segmented';
import { PillButton } from '@/components/ui';
import type { Person } from '@/data/people';
import { useBorp } from '@/state/borp';
import { colors, type } from '@/theme';

type Who = 'borp' | 'all';
const WHO: { key: Who; label: string }[] = [
  { key: 'borp', label: 'BORP volunteers' },
  { key: 'all', label: 'Everyone' },
];

const open = (p: Person) => router.push({ pathname: '/admin/volunteer/[id]', params: { id: p.email } });

export default function VolunteersScreen() {
  const { people, admins, setAffiliation, decline } = useBorp();
  const activity = useActivity();
  const line = useActivityLine();
  const [who, setWho] = useState<Who>('borp');
  const requests = people.filter(p => p.request);
  const list = people
    .filter(p => !admins.some(a => a.email === p.email) && !p.request)
    .filter(p => who === 'all' || p.affiliation === 'borp')
    .sort((a, b) => activity(b).recent - activity(a).recent || b.activeAt - a.activeAt);

  return (
    <SubScreen title="Volunteers">
      {requests.length ? (
        <Section title="Want to volunteer" variant="heading" gap={0}>
          {requests.map((p, i) => (
            <PersonRow
              key={p.email}
              person={p}
              divider={i > 0}
              detail={p.request?.note ? `“${p.request.note}”` : `Asked ${formatWhen(p.request!.at)}`}
              onPress={() => open(p)}
              actions={[
                { name: 'approve', label: 'Approve', onPress: () => setAffiliation(p.email, 'borp') },
                { name: 'decline', label: 'Decline', onPress: () => decline(p.email) },
              ]}
              end={
                <View style={styles.actions}>
                  <PillButton
                    label="Approve"
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      setAffiliation(p.email, 'borp');
                    }}
                    accessibilityLabel={`Approve ${p.name}`}
                    style={styles.approve}
                  />
                  <Pressable onPress={() => decline(p.email)} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Decline ${p.name}`}>
                    <XSmall size={16} color={colors.secondary} />
                  </Pressable>
                </View>
              }
            />
          ))}
        </Section>
      ) : null}

      <View style={styles.listHead}>
        <Segmented options={WHO} value={who} onChange={setWho} accessibilityLabel="Whose activity to show" />
        <View>
          {list.map((p, i) => (
            <PersonRow key={p.email} person={p} divider={i > 0} detail={line(p, who === 'all')} onPress={() => open(p)} />
          ))}
          {!list.length ? <Text style={styles.none}>No one yet</Text> : null}
        </View>
      </View>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  approve: { height: 36, paddingHorizontal: 14, borderRadius: 18 },
  listHead: { gap: 8 },
  none: { ...type.rowDetail, paddingVertical: 16 },
});
