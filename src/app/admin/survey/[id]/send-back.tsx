// Sending a survey back — BORP's side, not in Figma yet. A sheet with one message to the surveyor: what to
// change and why. It lands on their survey as BORP's note (the bubble on "BORP asked for a change"), the
// survey reads "Changes requested" in navy on their profile, and they can reply. Starts with "Thanks,
// <name>! " so a correction never opens cold.
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { useNames } from '@/components/admin/parts';
import { BottomBar } from '@/components/layout';
import { Button } from '@/components/ui';
import { useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { GUTTER, colors, type } from '@/theme';

export default function SendBackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allSubmissions, decide } = useSurvey();
  const sub = allSubmissions.find(s => s.id === id);
  const trail = useTrails().getTrail(sub?.trailId ?? '');
  const { first } = useNames();
  const insets = useSafeAreaInsets();
  const name = sub ? first(sub.by) : '';
  const [text, setText] = useState(`Thanks, ${name}! `);
  if (!sub || !trail) return null;
  const ready = text.trim().length > `Thanks, ${name}!`.length;

  const send = () => {
    decide(sub.id, 'changes', text.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.content, { paddingBottom: 120 + insets.bottom }]}>
        <Text style={type.title} accessibilityRole="header">
          Ask {name} for a change
        </Text>
        <Text style={styles.subtitle}>{trail.name}</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus
          multiline
          placeholder="What should they change?"
          placeholderTextColor={colors.tertiary}
          selectionColor={colors.selection}
          accessibilityLabel={`Message to ${name}`}
          style={styles.input}
        />
      </View>
      <BottomBar>
        <Button label={`Send to ${name}`} size="large" disabled={!ready} onPress={send} accessibilityHint="Their survey shows Changes requested, with this note" />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { flex: 1, paddingTop: 32, paddingHorizontal: GUTTER, gap: 6 },
  subtitle: { fontSize: 15, color: colors.secondary, marginBottom: 18 },
  input: { minHeight: 180, padding: 14, borderRadius: 14, fontSize: 17, lineHeight: 24, color: colors.ink, textAlignVertical: 'top', backgroundColor: colors.fill, outlineWidth: 0, outlineColor: 'transparent' },
});
