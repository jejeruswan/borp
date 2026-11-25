// A conversation about one survey, between BORP and the person who surveyed it, like Messages or Airbnb's
// inbox: theirs on the left in grey, yours on the right in black (Airbnb's own messages are near-black, and
// navy stays rare). The date sits under a bubble only when the day changes. The reply field is one line
// that grows, with a round send button that turns black once there's something to send.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { formatWhen } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import type { Message } from '@/state/survey';
import { colors } from '@/theme';

/** `mine` = which side is you: BORP on the review side, the surveyor on theirs. */
export function Thread({ messages, mine, theirName }: { messages: Message[]; mine: Message['from']; theirName: string }) {
  return (
    <View style={styles.thread}>
      {messages.map((m, i) => {
        const me = m.from === mine;
        const next = messages[i + 1];
        const showDay = !next || new Date(next.at).toDateString() !== new Date(m.at).toDateString() || next.from !== m.from;
        return (
          <View key={m.id} style={[styles.item, me ? styles.right : styles.left]} accessible accessibilityLabel={`${me ? 'You' : theirName}, ${formatWhen(m.at)}: ${m.text}`}>
            <View style={[styles.bubble, me ? styles.mine : styles.theirs]}>
              <Text style={[styles.text, me && styles.textMine]}>{m.text}</Text>
            </View>
            {showDay ? <Text style={styles.when}>{me ? formatWhen(m.at) : `${theirName} · ${formatWhen(m.at)}`}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

export function Composer({ placeholder, onSend, accessibilityLabel }: { placeholder: string; onSend: (text: string) => void; accessibilityLabel: string }) {
  const [text, setText] = useState('');
  const ready = text.trim().length > 0;
  const send = () => {
    if (!ready) return;
    Haptics.selectionAsync();
    onSend(text);
    setText('');
  };
  return (
    <View style={styles.composer}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor={colors.tertiary}
        selectionColor={colors.selection}
        multiline
        numberOfLines={1}
        accessibilityLabel={accessibilityLabel}
        style={styles.input}
      />
      <Pressable
        onPress={send}
        disabled={!ready}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Send"
        accessibilityState={{ disabled: !ready }}
        style={({ pressed }) => [styles.send, ready && styles.sendReady, pressed && styles.pressed]}>
        <Icon name="up" size={18} color={colors.white} strokeWidth={2.4} />
      </Pressable>
    </View>
  );
}

const SEND = 36;

const styles = StyleSheet.create({
  thread: { gap: 6 },
  item: { maxWidth: '82%', gap: 4 },
  left: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  right: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  // Tail corner toward the speaker's side, like the step bubble on a sent survey
  bubble: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20 },
  theirs: { backgroundColor: colors.fill, borderTopLeftRadius: 6 },
  mine: { backgroundColor: colors.ink, borderTopRightRadius: 6 },
  text: { fontSize: 15, lineHeight: 21, color: colors.ink },
  textMine: { color: colors.white },
  when: { fontSize: 13, color: colors.tertiary, marginBottom: 6, fontVariant: ['tabular-nums'] },

  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 6, paddingLeft: 16, borderRadius: 24, backgroundColor: colors.fill },
  // outlineWidth only affects web previews
  input: { flex: 1, minHeight: SEND, maxHeight: 120, paddingTop: 8, paddingBottom: 8, fontSize: 15, lineHeight: 20, color: colors.ink, outlineWidth: 0, outlineColor: 'transparent' },
  send: { width: SEND, height: SEND, borderRadius: SEND / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.disabled },
  sendReady: { backgroundColor: colors.ink },
  pressed: { opacity: 0.6 },
});
