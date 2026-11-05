// How you go on trails — not in Figma yet. Everything the person has added (an everyday chair, a power
// chair for longer trails, a walker…) and which one they're using today, like picking a Wi-Fi network:
// tap a row to use it (navy check), the pencil to change or remove it. Each row leads with its kind's icon,
// since a name of their own ("Trail chair", "Old faithful") may not say what it is. Trail pages compare with the one in
// use. Picking applies at once, so there's no Save.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { GUTTER, SubScreen } from '@/components/account/parts';
import { AID_ICON, Icon } from '@/components/trails/icons';
import { type MyAid, aidName, limitsLine, useAccount } from '@/state/account';
import { colors } from '@/theme';

const edit = (id: string) => router.push({ pathname: '/account/how-you-go/[id]', params: { id } });

export default function HowYouGoScreen() {
  const { aids, mobility, pickAid } = useAccount();
  const pick = (a: MyAid) => {
    if (a.id === mobility?.id) return;
    Haptics.selectionAsync();
    pickAid(a.id);
  };
  return (
    <SubScreen title="How you go on trails">
      <View>
        {aids.map((a, i) => (
          <AidRow key={a.id} aid={a} on={a.id === mobility?.id} divider={i > 0} onPress={() => pick(a)} />
        ))}
        <Pressable
          onPress={() => edit('new')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, aids.length > 0 && styles.divider, pressed && styles.pressed]}>
          <View style={styles.mark} />
          <View style={styles.kind}>
            <Icon name="plus" size={22} color={colors.navy} strokeWidth={2} />
          </View>
          <Text style={styles.add}>{aids.length ? 'Add another' : 'Add how you go'}</Text>
        </Pressable>
      </View>
    </SubScreen>
  );
}

function AidRow({ aid, on, divider, onPress }: { aid: MyAid; on: boolean; divider: boolean; onPress: () => void }) {
  const name = aidName(aid);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${name}, ${limitsLine(aid)}`}
      accessibilityActions={[{ name: 'edit', label: 'Edit' }]}
      onAccessibilityAction={() => edit(aid.id)}
      style={({ pressed }) => [styles.row, divider && styles.divider, pressed && styles.pressed]}>
      <View style={styles.mark}>{on ? <Icon name="check" size={20} color={colors.navy} strokeWidth={2.4} /> : null}</View>
      <View style={styles.kind}>
        <Icon name={AID_ICON[aid.aid]} size={26} color={colors.ink} strokeWidth={1.6} />
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {limitsLine(aid)}
        </Text>
      </View>
      <Pressable
        onPress={() => edit(aid.id)}
        hitSlop={8}
        importantForAccessibility="no"
        accessibilityElementsHidden
        style={({ pressed }) => [styles.edit, pressed && styles.editPressed]}>
        <Icon name="edit" size={20} color={colors.navy} strokeWidth={1.8} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Full-bleed so the pressed highlight runs edge to edge
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 12, marginHorizontal: -GUTTER, paddingHorizontal: GUTTER },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  pressed: { backgroundColor: colors.fill },
  mark: { width: 20, alignItems: 'center' },
  kind: { width: 28, alignItems: 'center' },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 17, lineHeight: 22, fontWeight: '600', color: colors.ink },
  detail: { fontSize: 15, lineHeight: 20, color: colors.secondary, fontVariant: ['tabular-nums'] },
  add: { flex: 1, fontSize: 17, fontWeight: '600', color: colors.navy },
  edit: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  editPressed: { backgroundColor: '#e8e8e8' },
});
