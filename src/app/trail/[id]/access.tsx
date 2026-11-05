// Grade and surface — one tap from the trail page. The detail behind the three readings: where it gets
// steep (chart, drag to read), what the path is made of and what's in the way.
// No guideline table: the chart draws the 5% line, and every reading outside a guideline already says by how
// much ("2.5 in high, over 2 in").
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { keyReadings } from '@/components/trails/access';
import { GradeChart } from '@/components/trails/grade-chart';
import { Icon } from '@/components/trails/icons';
import { useTrails } from '@/state/trails';
import { colors } from '@/theme';

export default function TrailAccessScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);
  const readings = trail && keyReadings(trail);
  if (!trail || !readings) return null;
  const path = (trail.conditions ?? []).filter(c => c.icon === 'surface' || c.icon === 'rock');

  return (
    <SubScreen title="Grade and surface" subtitle={`${trail.name} · ${trail.last} survey`}>
      <GradeChart trail={trail} steepest={readings.grade.value} />

      <View>
        {path.map((c, i) => (
          <View key={c.label} style={[styles.row, i > 0 && styles.divider]} accessible accessibilityLabel={`${c.label}: ${c.value}${c.note ? `, ${c.note}` : ''}`}>
            <Icon name={c.icon} size={24} color={colors.ink} strokeWidth={1.5} />
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>{c.value}</Text>
              {c.note ? <Text style={[styles.rowDetail, c.mark === 'warn' && styles.outside]}>{c.note}</Text> : null}
            </View>
          </View>
        ))}
      </View>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14 },
  rowTitle: { fontSize: 16, color: colors.ink },
  rowDetail: { fontSize: 14, color: colors.secondary, marginTop: 2 },
  outside: { color: colors.navy, fontWeight: '500' },
});
