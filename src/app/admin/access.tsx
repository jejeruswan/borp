// Admin access — BORP's side, not in Figma yet. Who can review surveys and manage trails and volunteers,
// shared like a Google Doc: Bonnie owns it, adds anyone by email, and they get the Review tab in their own
// app the next time they open it (no separate app or website). Everyone else with access sees the list but
// can't change it. Tap someone (owner only) to take their access away.
import { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { ProfileAvatar, SubScreen } from '@/components/account/parts';
import { AdminRow } from '@/components/admin/parts';
import { Section } from '@/components/list';
import { Field, PillButton } from '@/components/ui';
import { useBorp } from '@/state/borp';
import { colors } from '@/theme';

const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

export default function AccessScreen() {
  const { admins, person, me, isOwner, addAdmin, removeAdmin } = useBorp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const add = () => {
    if (!looksLikeEmail(email)) return setError('That doesn’t look like an email address.');
    if (admins.some(a => a.email === email.trim().toLowerCase())) return setError('They already have access.');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addAdmin(email);
    setEmail('');
  };
  const askRemove = (who: string, name: string) => {
    const go = () => removeAdmin(who);
    if (Platform.OS === 'web') return go();
    Alert.alert(`Remove ${name}?`, 'They’ll stop seeing the Review tab. Their own surveys stay.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <SubScreen title="Admin access">
      {isOwner ? (
        <View style={styles.add}>
          <Field
            value={email}
            onChangeText={v => {
              setEmail(v);
              setError('');
            }}
            placeholder="Add people by email"
            accessibilityLabel="Email of someone to give admin access"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={add}
            error={error}
            containerStyle={styles.flex}
          />
          <PillButton label="Add" onPress={add} style={styles.addButton} />
        </View>
      ) : null}

      <Section title="People with access" gap={0}>
        {admins.map((a, i) => {
          const p = person(a.email);
          const name = p?.name ?? a.email;
          const you = a.email === me.email;
          const canRemove = isOwner && a.role !== 'owner';
          return (
            <AdminRow
              key={a.email}
              picture={<ProfileAvatar user={p ?? { name: a.email }} size={44} />}
              title={you ? `${name} (you)` : name}
              detail={p ? a.email : 'Hasn’t opened the app yet'}
              onPress={() => canRemove && askRemove(a.email, name)}
              accessibilityLabel={`${name}, ${a.role === 'owner' ? 'owner' : 'admin'}`}
              divider={i > 0}
              dividerIndent={44 + 14}
              end={<Text style={styles.role}>{a.role === 'owner' ? 'Owner' : 'Admin'}</Text>}
            />
          );
        })}
      </Section>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  add: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  addButton: { height: 47 },
  role: { fontSize: 15, color: colors.secondary },
});
