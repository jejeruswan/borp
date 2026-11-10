// Saved — not in Figma yet. Every trail you've saved, two across like an Airbnb wishlist, newest first.
// The profile swipes through the same cards; this is the whole set. Unsave with the heart and the rest
// slide over. Nothing left → the one useful action.
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { SubScreen } from '@/components/account/parts';
import { SavedCard } from '@/components/account/saved-card';
import { EmptyState } from '@/components/list';
import { useAccount } from '@/state/account';
import { GUTTER } from '@/theme';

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
        <EmptyState title="No saved trails" />
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 24 },
});
