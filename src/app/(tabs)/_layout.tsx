// Home and Profile as tabs, with Review between them for BORP's admins. Both screens stay mounted, so switching is instant (no fade) and each keeps
// its scroll position. They share one dock that never reloads: its selection slides while the screen swaps.
import { type ComponentRef, type RefObject, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { router } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, useTabTrigger } from 'expo-router/ui';

import { Glass } from '@/components/glass';
import { Plus } from '@/components/icons';
import { TAB_BAR_HEIGHT, type Tab, TabBar } from '@/components/trails/parts';
import { useBorp } from '@/state/borp';
import { colors } from '@/theme';

export default function TabsLayout() {
  const contentRef = useRef<ComponentRef<typeof View>>(null); // what the glass dock frosts on Android

  return (
    <Tabs style={styles.flex}>
      <BlurTargetView ref={contentRef} style={styles.flex}>
        <TabSlot style={styles.slot} />
      </BlurTargetView>
      {/* Declares the tabs; the dock is what you see and tap */}
      <TabList style={styles.hidden}>
        <TabTrigger name="trails" href="/trails" />
        <TabTrigger name="review" href="/review" />
        <TabTrigger name="account" href="/account" />
      </TabList>
      <Dock blurTarget={contentRef} />
    </Tabs>
  );
}

function Dock({ blurTarget }: { blurTarget: RefObject<ComponentRef<typeof View> | null> }) {
  const { getTrigger, switchTab } = useTabTrigger({ name: 'trails' });
  const { isAdmin } = useBorp();
  const current: Tab = getTrigger('account')?.isFocused ? 'profile' : getTrigger('review')?.isFocused ? 'review' : 'home';

  return (
    <TabBar
      tabs={isAdmin ? ['home', 'review', 'profile'] : ['home', 'profile']}
      current={current}
      onSelect={tab => switchTab(tab === 'home' ? 'trails' : tab === 'review' ? 'review' : 'account', {})}
      blurTarget={blurTarget}
      accessory={
        current === 'home' ? (
          <Glass radius={TAB_BAR_HEIGHT / 2} tint={colors.navy} interactive style={styles.add}>
            <Pressable onPress={() => router.push('/add-trail')} accessibilityRole="button" accessibilityLabel="Add a new trail" style={styles.addHit}>
              <Plus size={22} color={colors.white} />
            </Pressable>
          </Glass>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // The slot grows to fit its screen by default, which leaves a list nothing to scroll in
  slot: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  hidden: { display: 'none' },
  add: { width: TAB_BAR_HEIGHT, height: TAB_BAR_HEIGHT },
  addHit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
