// How you go on trails — not in Figma yet. Everything the person has added (an everyday chair, a power
// chair for longer trails, a walker…) and which one they're using today, like picking a Wi-Fi network:
// tap a row to use it (navy check), the pencil to change or remove it. Each row leads with its kind's icon,
// since a name of their own ("Trail chair", "Old faithful") may not say what it is. Trail pages compare with the one in
// use. Picking applies at once, so there's no Save. The navy check is the list's one accent: the pencil and
// the Add row are black (DESIGN.md: inline actions are black), and Add reads like the profile's "Add yours".
// Hairlines between rows start under the names, past the check and the icon, like the profile's lists.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { ListRow } from '@/components/list';
import { AID_ICON, Icon } from '@/components/trails/icons';
import { type MyAid, aidName, limitsLine, useAccount } from '@/state/account';
import { colors, type } from '@/theme';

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
        <ListRow onPress={() => edit('new')} accessibilityRole="button" divider={aids.length > 0 && 'inset'} dividerIndent={TEXT_INDENT} style={styles.row}>
          {/* The check column only when there are rows to line up with */}
          {aids.length ? <View style={styles.mark} /> : null}
          <View style={styles.kind}>
            <Icon name="plus" size={24} color={colors.ink} strokeWidth={1.8} />
          </View>
          <Text style={[type.rowTitle, styles.text]}>{aids.length ? 'Add another' : 'Add how you go'}</Text>
        </ListRow>
      </View>
    </SubScreen>
  );
}

function AidRow({ aid, on, divider, onPress }: { aid: MyAid; on: boolean; divider: boolean; onPress: () => void }) {
  const name = aidName(aid);
  return (
    <ListRow
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${name}, ${limitsLine(aid)}`}
      accessibilityActions={[{ name: 'edit', label: 'Edit' }]}
      onAccessibilityAction={() => edit(aid.id)}
      divider={divider && 'inset'}
      dividerIndent={TEXT_INDENT}
      style={styles.row}>
      <View style={styles.mark}>{on ? <Icon name="check" size={20} color={colors.navy} strokeWidth={2.4} /> : null}</View>
      <View style={styles.kind}>
        <Icon name={AID_ICON[aid.aid]} size={26} color={colors.ink} strokeWidth={1.6} />
      </View>
      <View style={styles.text}>
        <Text style={type.rowTitle} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[type.rowDetail, styles.detail]} numberOfLines={1}>
          {limitsLine(aid)}
        </Text>
      </View>
      <Pressable
        onPress={() => edit(aid.id)}
        hitSlop={8}
        importantForAccessibility="no"
        accessibilityElementsHidden
        style={({ pressed }) => [styles.edit, pressed && styles.editPressed]}>
        <Icon name="edit" size={20} color={colors.ink} strokeWidth={1.8} />
      </Pressable>
    </ListRow>
  );
}

// Where the names start past the gutter: the check column, the icon column and the gaps after each
const TEXT_INDENT = 20 + 12 + 28 + 12;

const styles = StyleSheet.create({
  // Taller than a settings row: an icon and two lines
  row: { gap: 12, minHeight: 72, paddingVertical: 12 },
  mark: { width: 20, alignItems: 'center' },
  kind: { width: 28, alignItems: 'center' },
  text: { flex: 1, gap: 2 },
  detail: { fontVariant: ['tabular-nums'] },
  edit: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  editPressed: { backgroundColor: colors.pressed },
});
