// One pin, corrected by BORP before publishing — not in Figma yet. The photos first (they're the evidence,
// and where a face might need blurring: tap one), then what the pin is, its reading, and its note. The
// surveyor's answer stays one line under the title until it's changed back. Nothing changes until Save.
// Readings are typed here, not stepped: BORP is fixing a number from a photo or a voice note, at a desk.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';

import { SubScreen } from '@/components/account/parts';
import { BlurredPhoto } from '@/components/admin/blurred-photo';
import { useFix } from '@/components/admin/parts';
import { Section } from '@/components/list';
import { VoiceNoteRow } from '@/components/survey/media';
import { Chips, surveyStyles } from '@/components/survey/parts';
import { Button } from '@/components/ui';
import { pinWas } from '@/data/review';
import { PIN_KINDS, formatPinValue, pinKind, pinMark } from '@/data/survey';
import { type Pin, photoKey, useSurvey } from '@/state/survey';
import { GUTTER, colors } from '@/theme';

export default function ReviewPinScreen() {
  const { id, pin: pinId } = useLocalSearchParams<{ id: string; pin: string }>();
  const sub = useSurvey().allSubmissions.find(s => s.id === id);
  const { fix, setFix } = useFix(sub);
  const saved = fix?.pins.find(p => p.id === pinId);
  const [draft, setDraft] = useState<Pin | undefined>(saved);
  const [number, setNumber] = useState(saved?.value !== undefined ? String(saved.value) : '');
  const { width } = useWindowDimensions();

  if (!sub || !fix || !saved || !draft) {
    return (
      <SubScreen title="Pin not found">
        <Text style={surveyStyles.meta}>It may have been removed when surveys were merged.</Text>
      </SubScreen>
    );
  }

  const k = draft.kind ? pinKind(draft.kind) : undefined;
  const mark = pinMark(draft);
  const sent = sub.pins.find(p => p.id === pinId);
  const was = pinWas(sub, draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);
  const patch = (p: Partial<Pin>) => setDraft(d => (d ? { ...d, ...p } : d));
  const unit = k?.measure === 'level' ? '%' : 'in';
  // More than one photo: each a little narrower, so the next one peeks in from the edge
  const photoW = width - GUTTER * 2 - (draft.photos.length > 1 ? 24 : 0);

  const save = () => {
    setFix(f => ({ ...f, pins: f.pins.map(p => (p.id === draft.id ? draft : p)) }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };
  const restore = () => {
    if (!sent) return;
    setDraft({ ...sent });
    setNumber(sent.value !== undefined ? String(sent.value) : '');
  };

  return (
    <SubScreen
      title={`Pin ${draft.n} · ${k?.label ?? 'Voice pin'}`}
      subtitle={was ? `${draft.mi.toFixed(1)} mi in · sent as ${was}` : `${draft.mi.toFixed(1)} mi in`}
      cta={<Button label="Save" size="large" disabled={!changed} onPress={save} accessibilityHint={changed ? undefined : 'Nothing changed yet'} />}>
      {draft.photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.photos} snapToInterval={photoW + 12} decelerationRate="fast">
          {draft.photos.map((photo, i) => {
            const key = photoKey(draft.id, i);
            const blurs = fix.blurs[key] ?? [];
            const hidden = fix.hidden.includes(key);
            return (
              <Pressable
                key={key}
                onPress={() => router.push({ pathname: '/admin/survey/[id]/photo', params: { id: sub.id, photo: key } })}
                accessibilityRole="button"
                accessibilityLabel={`Photo ${i + 1}${blurs.length ? `, ${blurs.length} blurred` : ''}${hidden ? ', left out' : ''}`}
                accessibilityHint="Blur faces or leave it out"
                style={({ pressed }) => pressed && surveyStyles.pressed}>
                <BlurredPhoto photo={photo} blurs={blurs} hidden={hidden} width={photoW} radius={16} />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <Section title="What it is" gap={12}>
        <Chips
          options={PIN_KINDS.map(p => p.label)}
          value={k?.label}
          label="What the pin is"
          onChange={label => {
            const kind = PIN_KINDS.find(p => p.label === label)?.key;
            if (!kind || kind === draft.kind) return;
            // A different kind is judged differently: keep the number only if it's measured the same way
            const same = k && pinKind(kind).measure === k.measure;
            patch({ kind, choice: undefined, value: same ? draft.value : undefined });
            if (!same) setNumber('');
          }}
        />
      </Section>

      {k?.choices ? (
        <Section title={k.choiceLabel ?? 'Type'} gap={12}>
          <Chips options={k.choices.map(c => c.label)} value={draft.choice} label={k.choiceLabel ?? k.label} onChange={choice => patch({ choice })} clearable />
        </Section>
      ) : null}

      {k && k.measure !== 'none' ? (
        <Section title={k.key === 'obstacle' ? 'Height' : k.key === 'width' ? 'Width' : k.key === 'grade' ? 'Grade' : 'Cross slope'} gap={12}>
          <View style={styles.reading}>
            <TextInput
              value={number}
              onChangeText={v => {
                const clean = v.replace(/[^\d.]/g, '');
                setNumber(clean);
                const n = parseFloat(clean);
                patch({ value: Number.isFinite(n) ? n : undefined });
              }}
              keyboardType="decimal-pad"
              placeholder="—"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.selection}
              accessibilityLabel={`${k.label} reading in ${unit === '%' ? 'percent' : 'inches'}`}
              style={styles.readingInput}
            />
            <Text style={styles.readingUnit}>{unit}</Text>
          </View>
          {/* Outside the guideline: say how, in navy words. Fine: the guideline, grey */}
          <Text style={[styles.verdict, mark === 'warn' && styles.verdictOut]}>{mark === 'warn' ? k.fails : k.guideline ? `Guideline: ${k.guideline}` : ''}</Text>
        </Section>
      ) : null}

      <Section title="Note" gap={12}>
        <TextInput
          value={draft.note ?? ''}
          onChangeText={note => patch({ note: note || undefined })}
          placeholder="Nothing written"
          placeholderTextColor={colors.tertiary}
          selectionColor={colors.selection}
          multiline
          accessibilityLabel="The pin’s note"
          style={styles.note}
        />
        {draft.voice.map((v, i) => (
          <VoiceNoteRow key={v.uri} note={v} index={i} />
        ))}
      </Section>

      {was ? (
        <Pressable onPress={restore} hitSlop={8} accessibilityRole="button" accessibilityHint={`Puts it back to ${formatPinValue(sent ?? draft)}`} style={({ pressed }) => [styles.restore, pressed && surveyStyles.pressed]}>
          <Text style={surveyStyles.link}>Back to what was sent</Text>
        </Pressable>
      ) : null}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -GUTTER, marginTop: -12 },
  photos: { paddingHorizontal: GUTTER, gap: 12 },

  // Big number, small unit, like every reading in the app
  reading: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  readingInput: { minWidth: 72, fontSize: 32, lineHeight: 38, fontWeight: '600', letterSpacing: -0.5, color: colors.ink, fontVariant: ['tabular-nums'], padding: 0, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline, outlineWidth: 0, outlineColor: 'transparent' },
  readingUnit: { fontSize: 16, fontWeight: '500', color: colors.tertiary },
  verdict: { fontSize: 15, color: colors.secondary },
  verdictOut: { color: colors.navy, fontWeight: '500' },

  note: { minHeight: 88, padding: 14, borderRadius: 14, fontSize: 15, lineHeight: 21, color: colors.ink, textAlignVertical: 'top', backgroundColor: colors.fill, outlineWidth: 0, outlineColor: 'transparent' },
  restore: { alignSelf: 'flex-start', marginTop: -12 },
});
