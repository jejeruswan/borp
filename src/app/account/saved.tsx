// Saved — not in Figma yet. Every trail you've saved, two across like an Airbnb wishlist, newest first.
// The profile swipes through the same cards; this is the whole set. Unsave with the heart and the rest
// slide over. Nothing left → the one useful action.
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { GUTTER, SubScreen } from '@/components/account/parts';
import { SavedCard } from '@/components/account/saved-card';
import { Button } from '@/components/ui';
import { useAccount } from '@/state/account';
import { colors } from '@/theme';

const GAP = 16;

export default function SavedScreen() {
  const { saved } = useAccount();
  const { width } = useWindowDimensions();
  const card = Math.floor((width - GUTTER * 2 - GAP) / 2);
  return (
    <SubScreen title="Saved">
      {saved.length ? (
        <View style={styles.grid}>
          {saved.map(id => (
            <SavedCard key={id} trailId={id} width={card} />
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No saved trails</Text>
          <Button label="Find a trail" onPress={() => router.navigate('/trails')} style={styles.emptyButton} />
        </View>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 24 },
  empty: { gap: 16 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: colors.ink },
  emptyButton: { height: 56, borderRadius: 28 },
});
