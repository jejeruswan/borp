// Who surveys this trail — a sheet over the trail, BORP's side, not in Figma yet. BORP's own volunteers
// first, then everyone else who surveys, most active first; the one it's assigned to now has the check, like
// picking a Wi-Fi network. "Nobody" takes it off whoever had it. Picking one closes the sheet.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { PersonRow, useActivity, useActivityLine } from '@/components/admin/parts';
import { ListRow, Section } from '@/components/list';
import { Icon } from '@/components/trails/icons';
import { type Person } from '@/data/people';
import { useBorp } from '@/state/borp';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, type } from '@/theme';

export default function AssignTrailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTrail, updateTrail } = useTrails();
  const { people, admins } = useBorp();
  const activity = useActivity();
  const line = useActivityLine();
  const insets = useSafeAreaInsets();
  const trail = getTrail(id);
  if (!trail) return null;

  const pick = (email: string | undefined) => {
    Haptics.selectionAsync();
    updateTrail(trail.id, { assignee: email });
    router.back();
  };
  // BORP's admins review; they don't survey
  const surveyors = people.filter(p => !admins.some(a => a.email === p.email));
  const byActivity = (a: Person, b: Person) => activity(b).lastSent - activity(a).lastSent || b.activeAt - a.activeAt;
  const groups = [
    { title: 'BORP volunteers', list: surveyors.filter(p => p.affiliation === 'borp').sort(byActivity) },
    { title: 'Everyone else', list: surveyors.filter(p => p.affiliation === 'public').sort(byActivity) },
  ];
  const check = <Icon name="check" size={20} color={colors.navy} strokeWidth={2.4} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: 48 + insets.bottom }]}>
      <View style={styles.heading}>
        <Text style={type.title} accessibilityRole="header">
          Assign to
        </Text>
        <Text style={styles.subtitle}>{trail.name}</Text>
      </View>
      <ListRow onPress={() => pick(undefined)} accessibilityRole="radio" accessibilityState={{ checked: !trail.assignee }}>
        <Text style={[type.rowTitle, styles.flex]}>Nobody</Text>
        {!trail.assignee ? check : null}
      </ListRow>
      {groups.map(g =>
        g.list.length ? (
          <Section key={g.title} title={g.title} gap={0}>
            {g.list.map((p, i) => (
              <PersonRow key={p.email} person={p} divider={i > 0} detail={line(p)} onPress={() => pick(p.email)} end={trail.assignee === p.email ? check : <View />} />
            ))}
          </Section>
        ) : null,
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingTop: 32, paddingHorizontal: GUTTER, gap: 28 },
  heading: { gap: 6 },
  subtitle: { fontSize: 15, color: colors.secondary },
});
