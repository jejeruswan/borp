// A trail for this volunteer — a sheet, BORP's side, not in Figma yet. The trails that need a survey and
// aren't anyone's yet, high priority first, then by name. Picking one assigns it and closes the sheet.
// (Sorting by distance from where this person usually surveys would be a good next step.)
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { TrailAdminRow } from '@/components/admin/parts';
import { needsSurvey } from '@/components/trails/status';
import { useBorp } from '@/state/borp';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, type } from '@/theme';

export default function AssignToVolunteerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trails, updateTrail } = useTrails();
  const p = useBorp().person(id);
  const insets = useSafeAreaInsets();
  if (!p) return null;
  const open = trails
    .filter(t => needsSurvey(t.status) && !t.assignee && !t.isNew)
    .sort((a, b) => Number(!!b.priority) - Number(!!a.priority) || a.name.localeCompare(b.name));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: 48 + insets.bottom }]}>
      <View style={styles.heading}>
        <Text style={type.title} accessibilityRole="header">
          Assign a trail
        </Text>
        <Text style={styles.subtitle}>{p.name}</Text>
      </View>
      <View>
        {open.map((t, i) => (
          <TrailAdminRow
            key={t.id}
            trail={t}
            divider={i > 0}
            onPress={() => {
              Haptics.selectionAsync();
              updateTrail(t.id, { assignee: p.email });
              router.back();
            }}
          />
        ))}
        {!open.length ? <Text style={styles.subtitle}>Every trail that needs a survey has someone</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingTop: 32, paddingHorizontal: GUTTER, gap: 20 },
  heading: { gap: 6 },
  subtitle: { fontSize: 15, color: colors.secondary },
});
