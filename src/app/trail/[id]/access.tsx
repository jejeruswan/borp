// Grade and surface — one tap from the trail page. The detail behind the three readings, one question per
// section like the trail page: where it gets steep (chart, drag to read), what the path is made of, what's in
// the way. Each is a 13 caption over its answer (17, with a 15 line under it), 16 apart, sections 40 apart.
// No glyphs beside the answers: the caption names them ("None found" needs "Obstacles" over it, and the layers
// and rock glyphs didn't say it on their own). Navy only for the words that say something's outside a
// guideline ("Not passable"). No guideline table: the chart draws the 5% line, and every reading outside a
// guideline already says how.
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { Section } from '@/components/list';
import { keyReadings } from '@/components/trails/access';
import { GradeChart } from '@/components/trails/grade-chart';
import { useTrails } from '@/state/trails';
import { colors, type } from '@/theme';

export default function TrailAccessScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);
  const readings = trail && keyReadings(trail);
  if (!trail || !readings) return null;
  const path = (trail.conditions ?? []).filter(c => c.icon === 'surface' || c.icon === 'rock');

  return (
    <SubScreen title="Grade and surface" subtitle={`${trail.name} · ${trail.last} survey`} gap={40}>
      <GradeChart trail={trail} steepest={readings.grade.value} />

      {path.map(c => (
        <Section key={c.label} title={c.label} gap={16}>
          <View accessible accessibilityLabel={`${c.label}: ${c.value}${c.note ? `, ${c.note}` : ''}`} style={styles.answer}>
            <Text style={styles.value}>{c.value}</Text>
            {c.note ? <Text style={[type.rowDetail, c.mark === 'warn' && styles.outside]}>{c.note}</Text> : null}
          </View>
        </Section>
      ))}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  answer: { gap: 2 },
  value: { ...type.rowTitle },
  outside: { color: colors.navy, fontWeight: '500' },
});
