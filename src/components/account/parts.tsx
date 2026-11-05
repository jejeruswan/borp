// Shared pieces for the profile and settings screens — not in Figma yet; styled like the trail screens
// (flat white, 24pt gutter, hairlines instead of boxes, round glass back button, large title that tucks
// into a frosted bar as you scroll, like iOS).
import { Children, type ReactNode } from 'react';
import { Image, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Frost } from '@/components/glass';
import { CaretLeft } from '@/components/icons';
import { Icon, type IconName } from '@/components/trails/icons';
import { RoundButton } from '@/components/trails/parts';
import { type User, initials, photoSource } from '@/state/account';
import { colors } from '@/theme';

export const GUTTER = 24;

/* ---------- Avatar ---------- */

/** Your photo, or your initials on navy. */
export function ProfileAvatar({ user, size = 72 }: { user: Pick<User, 'name' | 'photo'>; size?: number }) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (user.photo) return <Image source={photoSource(user.photo)} style={[round, styles.photo]} accessibilityLabel="Your photo" accessibilityIgnoresInvertColors />;
  return (
    <View style={[round, styles.initials]} accessible accessibilityLabel={`${user.name}, no photo`}>
      <Text style={[styles.initialsText, { fontSize: size * 0.36 }]}>{initials(user.name) || '?'}</Text>
    </View>
  );
}

/* ---------- Screen shell ---------- */

type SubScreenProps = {
  title: string;
  subtitle?: string;
  /** Pinned bottom bar, e.g. a Save button. */
  cta?: ReactNode;
  children: ReactNode;
};

/** Pushed profile screen: round back button, large title, scrolling body. The title slides into a
 *  frosted bar once it scrolls under the back button. */
export function SubScreen({ title, subtitle, cta, children }: SubScreenProps) {
  const insets = useSafeAreaInsets();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });
  const barH = insets.top + BAR_HEIGHT;
  // Slide, don't fade: a fading blur renders badly on iOS
  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(y.get(), [20, 52], [-barH, 0], Extrapolation.CLAMP) }],
  }));
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + BAR_HEIGHT + 8, paddingBottom: (cta ? 120 : 48) + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.heading}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {children}
      </Animated.ScrollView>
      <Animated.View style={[styles.bar, { height: barH }, barStyle]} pointerEvents="none">
        <Frost style={[StyleSheet.absoluteFill, styles.barFrost, { paddingTop: insets.top }]}>
          <Text style={styles.barTitle} numberOfLines={1}>
            {title}
          </Text>
        </Frost>
      </Animated.View>
      <RoundButton label="Back" onPress={() => router.back()} style={{ top: insets.top + (BAR_HEIGHT - 44) / 2, left: 16 }}>
        <CaretLeft />
      </RoundButton>
      {cta ? <Frost style={[styles.cta, { paddingBottom: Math.max(insets.bottom, 16) }]}>{cta}</Frost> : null}
    </View>
  );
}

/* ---------- Grouped rows ---------- */

/** A quiet caption over rows split by hairlines, with an optional footnote. No card around it. */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View>
      {title ? (
        <Text style={styles.groupTitle} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {rows.map((row, i) => (
        <View key={i} style={i > 0 && styles.divider}>
          {row}
        </View>
      ))}
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
}

type RowProps = {
  icon?: IconName;
  label: string;
  /** Second line under the label. */
  detail?: string;
  /** Right-aligned value, e.g. the current setting. */
  value?: string;
  onPress?: () => void;
  /** Red label for sign out / delete. */
  destructive?: boolean;
  accessibilityHint?: string;
};

export function Row({ icon, label, detail, value, onPress, destructive, accessibilityHint }: RowProps) {
  const tint = destructive ? colors.error : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[label, value, detail].filter(Boolean).join(', ')}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      {icon ? <Icon name={icon} size={22} color={destructive ? colors.error : colors.ink} strokeWidth={1.7} /> : null}
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: tint }]}>{label}</Text>
        {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      </View>
      {value ? (
        <Text style={styles.rowValue} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {onPress && !destructive ? <Icon name="next" size={16} color={colors.quaternary} strokeWidth={2} /> : null}
    </Pressable>
  );
}

type SwitchRowProps = { icon?: IconName; label: string; detail?: string; value: boolean; onChange: (v: boolean) => void };

/** The whole row toggles, not just the switch, so it's an easy target with gloves on. */
export function SwitchRow({ icon, label, detail, value, onChange }: SwitchRowProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      accessibilityHint={detail}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      {icon ? <Icon name={icon} size={22} color={colors.ink} strokeWidth={1.7} /> : null}
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.navy, false: '#e3e3e3' }}
        thumbColor={colors.white}
        ios_backgroundColor="#e3e3e3"
        // react-native-web tints the thumb teal when on unless told otherwise
        {...(Platform.OS === 'web' && ({ activeThumbColor: colors.white } as object))}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </Pressable>
  );
}

const BAR_HEIGHT = 56; // the 44pt back button with 6pt above and below, as on the trail page

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingHorizontal: GUTTER, gap: 36 },
  heading: { gap: 6 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '600', letterSpacing: -0.4, color: colors.ink },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.secondary },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  barFrost: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 72 },
  barTitle: { fontSize: 17, fontWeight: '600', color: colors.ink },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: GUTTER, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },

  photo: { backgroundColor: colors.fill },
  initials: { backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  initialsText: { fontWeight: '600', color: colors.white, letterSpacing: 0.5 },

  groupTitle: { fontSize: 13, fontWeight: '600', color: colors.tertiary, marginBottom: 4 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  footer: { fontSize: 13, lineHeight: 18, color: colors.tertiary, marginTop: 8 },

  // Full-bleed so the pressed highlight runs edge to edge; the hairlines stay inside the gutter
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 56, paddingVertical: 14, marginHorizontal: -GUTTER, paddingHorizontal: GUTTER },
  rowPressed: { backgroundColor: colors.fill },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 17, color: colors.ink },
  rowDetail: { fontSize: 13, lineHeight: 18, color: colors.tertiary },
  rowValue: { maxWidth: '50%', fontSize: 15, color: colors.secondary },
});
