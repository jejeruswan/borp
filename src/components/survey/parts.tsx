// Shared pieces for the survey screens — not in Figma yet; styled to match the trail details screen
// (flat white, 24pt gutter, quiet captions over groups, hairlines not boxes, frosted bottom bar).
import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Frost } from '@/components/glass';
import { CaretLeft } from '@/components/icons';
import { Icon } from '@/components/trails/icons';
import { RoundButton } from '@/components/trails/parts';
import { colors } from '@/theme';

export const GUTTER = 24;
export const HAIR = { borderColor: colors.line, borderWidth: 0.5 } as const;
export const STEPS = ['Get ready', 'At the trailhead', 'On the trail'] as const;

type ScreenProps = {
  /** 1-based step in STEPS. Leave out after the last step (Review and send). */
  step?: number;
  /** Small line above the title when there's no step label, e.g. the trail name. */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Floating button top-right, e.g. help. */
  right?: ReactNode;
  /** Bottom bar: usually a Button plus a short note. */
  cta: ReactNode;
  children: ReactNode;
};

/** Scrolling survey step with a back button, a step label and a pinned bottom bar. */
export function SurveyScreen({ step, eyebrow, title, subtitle, right, cta, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 64, paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.heading}>
          {step ? <StepLabel step={step} /> : null}
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {children}
      </ScrollView>
      {/* Frosts the page as it scrolls under the status bar */}
      <Frost style={[styles.statusBand, { height: insets.top }]} />
      <RoundButton label="Back" onPress={() => router.back()} style={{ top: insets.top + 6, left: 16 }}>
        <CaretLeft />
      </RoundButton>
      {right ? <View style={[styles.right, { top: insets.top + 6 }]}>{right}</View> : null}
      <Frost style={[styles.cta, { paddingBottom: Math.max(insets.bottom, 16) }]}>{cta}</Frost>
    </View>
  );
}

/** Three bars across the page, filled up to this step. No "1 of 3": with three bars the count is plain to
 *  see, and the step's name is the title right under it. VoiceOver still reads the count. */
export function StepLabel({ step }: { step: number }) {
  return (
    <View style={styles.bars} accessible accessibilityLabel={`Step ${step} of ${STEPS.length}, ${STEPS[step - 1]}`}>
      {STEPS.map((s, i) => (
        <View key={s} style={[styles.bar, i < step && styles.barOn]} />
      ))}
    </View>
  );
}

export function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        {aside ? <Text style={styles.faint}>{aside}</Text> : null}
      </View>
      {children}
    </View>
  );
}

/** Single-choice chips: big filled targets (gloves, sun), black once chosen. Tap the chosen one again to
 *  clear it when the parent allows it (passes undefined). `previous` marks the option the last survey
 *  picked with a black ring and a clock turning back, no caption: pick the same one and the glyph turns
 *  white inside the black fill ("still true"); pick another and the ringed one stays beside it, so the
 *  change shows at a glance. */
export function Chips({
  options,
  value,
  onChange,
  label,
  clearable,
  previous,
  icon,
}: {
  options: string[];
  value?: string;
  onChange: (v: string | undefined) => void;
  label: string;
  clearable?: boolean;
  previous?: string;
  /** A glyph before the word, for options that are easier to tell apart by picture (a walker vs a scooter). */
  icon?: (option: string, color: string) => ReactNode;
}) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map(o => {
        const on = value === o;
        const last = previous === o;
        return (
          <Pressable
            key={o}
            onPress={() => onChange(on && clearable ? undefined : o)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={last ? `${o}, last survey's answer` : o}
            accessibilityHint={on && clearable ? 'Tap again to clear' : undefined}
            style={({ pressed }) => [styles.chip, (icon || last) && styles.chipWithIcon, last && styles.chipLast, pressed && styles.chipPressed, on && styles.chipOn]}>
            {last ? <Icon name="history" size={16} color={on ? colors.white : colors.ink} strokeWidth={2} /> : null}
            {icon?.(o, on ? colors.white : colors.ink)}
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const surveyStyles = StyleSheet.create({
  ctaNote: { fontSize: 13, color: colors.secondary, textAlign: 'center' },
  meta: { fontSize: 15, lineHeight: 20, color: colors.secondary },
  faint: { fontSize: 13, color: colors.tertiary },
  link: { fontSize: 15, fontWeight: '600', color: colors.navy },
  pressed: { opacity: 0.6 },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  statusBand: { position: 'absolute', top: 0, left: 0, right: 0 },
  content: { paddingHorizontal: GUTTER, gap: 32 },
  heading: { gap: 4 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '600', letterSpacing: -0.4, color: colors.ink },
  eyebrow: { fontSize: 13, fontWeight: '500', color: colors.secondary },
  subtitle: { fontSize: 15, lineHeight: 20, color: colors.secondary },
  right: { position: 'absolute', right: 16, width: 44, height: 44 }, // RoundButton is 44pt
  faint: surveyStyles.faint,
  pressed: surveyStyles.pressed,

  bars: { flexDirection: 'row', gap: 4, marginBottom: 12 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.hairline },
  barOn: { backgroundColor: colors.ink },

  // Same quiet caption as the trail page: the content under it is the headline
  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: colors.tertiary },

  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, backgroundColor: colors.fill },
  // The icon's side gets a little less padding, so the pill still looks evenly padded
  chipWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 12 },
  // The ring sits inside the chip's size, so the ringed one doesn't stand taller than the rest
  chipLast: { borderWidth: 1.5, borderColor: colors.ink, paddingLeft: 10.5, paddingRight: 14.5 },
  chipPressed: { backgroundColor: '#e8e8e8' },
  chipOn: { backgroundColor: colors.ink },
  chipText: { fontSize: 15, fontWeight: '500', color: colors.ink },
  chipTextOn: { fontWeight: '600', color: colors.white },

  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: GUTTER, gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
});
