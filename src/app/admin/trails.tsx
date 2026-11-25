// Every trail, for BORP — not in Figma yet. Search, then which ones (all, the ones needing a survey, high
// priority, new ones people added), then the list: each trail's map, name, and its status word with high
// priority and who it's assigned to. Tap one to manage it. "Add a trail" is the first row, like "Add
// another" on How you go; trails BORP adds are confirmed straight away.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { TrailAdminRow } from '@/components/admin/parts';
import { ListRow } from '@/components/list';
import { Icon } from '@/components/trails/icons';
import { Segmented } from '@/components/trails/segmented';
import { needsSurvey } from '@/components/trails/status';
import { SearchBar } from '@/components/ui';
import type { Trail } from '@/data/trails';
import { useTrails } from '@/state/trails';
import { colors, type } from '@/theme';

type Which = 'all' | 'needs' | 'priority' | 'new';
const WHICH: { key: Which; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'needs', label: 'Needs survey' },
  { key: 'priority', label: 'Priority' },
  { key: 'new', label: 'New' },
];
const FILTER: Record<Which, (t: Trail) => boolean> = {
  all: () => true,
  needs: t => needsSurvey(t.status),
  priority: t => !!t.priority,
  new: t => !!t.isNew,
};

export default function AdminTrailsScreen() {
  const { trails } = useTrails();
  const [which, setWhich] = useState<Which>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  // High priority first, then new ones waiting, then by name
  const shown = trails
    .filter(FILTER[which])
    .filter(t => !q || `${t.name} ${t.park} ${t.city}`.toLowerCase().includes(q))
    .sort((a, b) => Number(!!b.priority) - Number(!!a.priority) || Number(!!b.isNew) - Number(!!a.isNew) || a.name.localeCompare(b.name));

  return (
    <SubScreen title="Trails">
      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search trails" />
        <Segmented options={WHICH} value={which} onChange={setWhich} accessibilityLabel="Which trails" />
      </View>
      <View style={styles.list}>
        {!q && which === 'all' ? (
          <ListRow onPress={() => router.push('/add-trail')} accessibilityRole="button" accessibilityLabel="Add a trail">
            <View style={styles.add}>
              <Icon name="plus" size={24} color={colors.ink} strokeWidth={1.8} />
            </View>
            <Text style={type.rowTitle}>Add a trail</Text>
          </ListRow>
        ) : null}
        {shown.map((t, i) => (
          <TrailAdminRow key={t.id} trail={t} divider={i > 0 || (!q && which === 'all')} />
        ))}
        {!shown.length ? <Text style={styles.none}>No trails match</Text> : null}
      </View>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  controls: { gap: 12, marginTop: -12 },
  list: { marginTop: -20 },
  add: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fill },
  none: { ...type.rowDetail, paddingVertical: 16 },
});
