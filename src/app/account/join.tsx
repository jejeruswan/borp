// Volunteer with BORP — from Settings, not in Figma yet. Anyone can survey with the app; this is for people
// who want to volunteer with BORP itself, so BORP can assign them trails. One optional note, then Send
// request; BORP answers on their side (the Review tab). Once sent, the page says so and offers to cancel;
// once approved, it says since when. What being a BORP volunteer involves is BORP's to describe (and to
// decide how to thank people for), so the page doesn't promise anything.
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { Section } from '@/components/list';
import { formatWhen } from '@/components/survey/summary';
import { Button } from '@/components/ui';
import { useBorp } from '@/state/borp';
import { colors } from '@/theme';

export default function JoinScreen() {
  const { me, requestToJoin, cancelRequest } = useBorp();
  const [note, setNote] = useState('');

  if (me.affiliation === 'borp') {
    return (
      <SubScreen title="You volunteer with BORP" subtitle={me.borpSince ? `Since ${me.borpSince}` : undefined}>
        <Text style={styles.body}>Trails BORP asks you to survey show at the top of your profile.</Text>
      </SubScreen>
    );
  }

  if (me.request) {
    return (
      <SubScreen
        title="Request sent"
        subtitle={formatWhen(me.request.at)}
        cta={<Button label="Cancel request" variant="soft" size="large" onPress={cancelRequest} style={styles.soft} />}>
        <Text style={styles.body}>BORP will get back to you here.</Text>
        {me.request.note ? (
          <Section title="Your note">
            <Text style={styles.body}>{me.request.note}</Text>
          </Section>
        ) : null}
      </SubScreen>
    );
  }

  return (
    <SubScreen
      title="Volunteer with BORP"
      subtitle="BORP volunteers get trails to survey from BORP."
      cta={
        <Button
          label="Send request"
          size="large"
          onPress={() => {
            requestToJoin(note);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.back();
          }}
        />
      }>
      <Section title="Anything BORP should know?">
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Where you live, how you get around, when you’re free…"
          placeholderTextColor={colors.tertiary}
          selectionColor={colors.selection}
          multiline
          accessibilityLabel="Note for BORP, optional"
          style={styles.note}
        />
      </Section>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 17, lineHeight: 24, color: colors.ink },
  soft: { backgroundColor: colors.fill },
  note: { minHeight: 120, padding: 14, borderRadius: 14, fontSize: 15, lineHeight: 21, color: colors.ink, textAlignVertical: 'top', backgroundColor: colors.fill, outlineWidth: 0, outlineColor: 'transparent' },
});
