// Shared pieces for the profile and settings screens — not in Figma yet; styled like the trail screens
// (flat white, 24pt gutter, hairlines instead of boxes, round glass back button, large title that tucks
// into a frosted bar as you scroll, like iOS).
import { Children, type ReactElement, type ReactNode, cloneElement, isValidElement, useState } from 'react';
import { Image, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { BackButton, BottomBar, TitleBar } from '@/components/layout';
import { Chevron, ListRow, Section } from '@/components/list';
import { Icon, type IconName } from '@/components/trails/icons';
import { type User, initials, photoSource } from '@/state/account';
import { GUTTER, colors, layout, type } from '@/theme';

/* ---------- Avatar ---------- */

/** Your photo, or your initials in grey on the grey fill (a placeholder, not an accent: a column of navy
 *  discs was the loudest thing on BORP's lists). */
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
  /** Above the title, e.g. a person's photo on BORP's page for them (like Contacts). */
  lead?: ReactNode;
  /** Pinned bottom bar, e.g. a Save button. */
  cta?: ReactNode;
  /** Space between the body's blocks. Settings' caption-over-rows groups use 24, so about 40 of white sits
   *  between one group's last row and the next caption, like the profile and the trail page. */
  gap?: number;
  children: ReactNode;
};

/** Pushed profile screen: round back button, large title, scrolling body. The title slides into a
 *  frosted bar once it scrolls under the back button. */
export function SubScreen({ title, subtitle, lead, cta, gap, children }: SubScreenProps) {
  const insets = useSafeAreaInsets();
  // A lead pushes the title down, so the bar takes it over that much later
  const [leadH, setLeadH] = useState(0);
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    y.set(e.contentOffset.y);
  });
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.content, gap != null && { gap }, { paddingTop: insets.top + layout.barHeight + 8, paddingBottom: (cta ? 120 : 48) + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.heading}>
          {lead ? (
            <View style={styles.lead} onLayout={e => setLeadH(e.nativeEvent.layout.height + 16)}>
              {lead}
            </View>
          ) : null}
          <Text style={type.title} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {children}
      </Animated.ScrollView>
      <TitleBar title={title} y={y} from={20 + leadH} to={52 + leadH} />
      <BackButton />
      {cta ? <BottomBar>{cta}</BottomBar> : null}
    </View>
  );
}

/* ---------- Grouped rows ---------- */

/** A quiet caption over rows split by hairlines, with an optional footnote. No card around it. Each row
 *  draws its own hairline, starting under its words (past a glyph), like iOS lists and the profile. A group
 *  whose rows are all hidden disappears with its caption. */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const rows = Children.toArray(children).filter(Boolean);
  if (!rows.length) return null;
  const body = (
    <View>
      {rows.map((row, i) => (isValidElement(row) ? cloneElement(row as ReactElement<{ divider?: boolean }>, { divider: i > 0 }) : row))}
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
  return title ? (
    <Section title={title} gap={4}>
      {body}
    </Section>
  ) : (
    body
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
  /** A hairline above the row, starting under the words. Set by `Group`. */
  divider?: boolean;
};

/** How far past the gutter a row's words start when a glyph leads: where its hairline starts. */
const GLYPH_INDENT = 22 + 16;

export function Row({ icon, label, detail, value, onPress, destructive, accessibilityHint, divider }: RowProps) {
  const tint = destructive ? colors.error : colors.ink;
  return (
    <ListRow
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[label, value, detail].filter(Boolean).join(', ')}
      accessibilityHint={accessibilityHint}
      divider={divider && 'inset'}
      dividerIndent={icon ? GLYPH_INDENT : 0}
      style={styles.row}>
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
      {onPress && !destructive ? <Chevron /> : null}
    </ListRow>
  );
}

type SwitchRowProps = { icon?: IconName; label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; divider?: boolean };

/** The whole row toggles, not just the switch, so it's an easy target with gloves on. */
export function SwitchRow({ icon, label, detail, value, onChange, divider }: SwitchRowProps) {
  return (
    <ListRow
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      accessibilityHint={detail}
      divider={divider && 'inset'}
      dividerIndent={icon ? GLYPH_INDENT : 0}
      style={styles.row}>
      {icon ? <Icon name={icon} size={22} color={colors.ink} strokeWidth={1.7} /> : null}
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        // Black when on, like a chosen chip or tile: navy is for things that need you, and an on switch doesn't
        trackColor={{ true: colors.ink, false: colors.pressed }}
        thumbColor={colors.white}
        ios_backgroundColor={colors.pressed}
        // react-native-web tints the thumb teal when on unless told otherwise
        {...(Platform.OS === 'web' && ({ activeThumbColor: colors.white } as object))}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </ListRow>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingHorizontal: GUTTER, gap: 36 },
  heading: { gap: 6 },
  lead: { marginBottom: 10 }, // + the heading's 6: 16 from the photo to the name
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.secondary },

  photo: { backgroundColor: colors.fill },
  initials: { backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
  initialsText: { fontWeight: '600', color: colors.secondary, letterSpacing: 0.5 },

  footer: { fontSize: 13, lineHeight: 18, color: colors.tertiary, marginTop: 8 },

  // Full-bleed (ListRow) so the pressed highlight runs edge to edge; the hairlines stay inside the gutter
  row: { gap: 16 },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 17, color: colors.ink },
  rowDetail: { fontSize: 13, lineHeight: 18, color: colors.tertiary },
  rowValue: { maxWidth: '50%', fontSize: 15, color: colors.secondary },
});
