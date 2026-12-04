// Groups and rows, shared by every screen. No boxes: a caption, rows and hairlines (DESIGN.md › Layout).
import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { router } from 'expo-router';

import { Icon } from '@/components/trails/icons';
import { PillButton } from '@/components/ui';
import { GUTTER, colors, type } from '@/theme';

/** A hairline across the top of whatever it styles: rows in a list, a bar's edge. */
export const divider = { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline } as const;

/* ---------- Section ---------- */

type SectionProps = {
  title: string;
  /** caption: a quiet 13pt grey caption over its content (most screens). heading: 20pt black (the profile). */
  variant?: 'caption' | 'heading';
  /** Makes the title a link with a chevron, opening its own page: black, like every tappable word. */
  onPress?: () => void;
  accessibilityHint?: string;
  /** A glyph before a linked title. */
  lead?: ReactNode;
  /** A link that asks something of you ("Check if this trail works for you"): navy and a size up, so it isn't missed. */
  invite?: boolean;
  /** Grey words at the right end of the title, e.g. a count. */
  aside?: string;
  /** Space between the title and the content. */
  gap?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A title over its content. The content is the headline, so the title stays quiet. */
export function Section({ title, variant = 'caption', onPress, accessibilityHint, lead, invite, aside, gap = 8, style, children }: SectionProps) {
  const heading = variant === 'heading';
  const titleStyle = [heading ? type.sectionHeading : type.caption, onPress && styles.link, invite && styles.invite];
  return (
    <View style={[{ gap }, style]}>
      {onPress ? (
        <Pressable
          onPress={onPress}
          hitSlop={12}
          accessibilityRole="link"
          accessibilityHint={accessibilityHint}
          style={({ pressed }) => [styles.head, (heading || invite) && styles.headTall, invite && styles.headInvite, pressed && styles.pressed]}>
          {lead}
          <Text style={titleStyle}>{title}</Text>
          <Icon name="next" size={heading ? 16 : invite ? 14 : 12} color={invite ? colors.navy : colors.ink} strokeWidth={2.4} />
        </Pressable>
      ) : (
        <View style={[styles.head, styles.headSpread, heading && styles.headTall]}>
          <Text style={titleStyle} accessibilityRole="header">
            {title}
          </Text>
          {aside ? <Text style={styles.aside}>{aside}</Text> : null}
        </View>
      )}
      {children}
    </View>
  );
}

/* ---------- Rows ---------- */

type ListRowProps = Omit<PressableProps, 'style' | 'children'> & {
  /** A hairline above the row. inset: inside the gutter, like iOS lists. full: edge to edge. */
  divider?: 'inset' | 'full' | false;
  /** How far past the gutter an inset divider starts, e.g. past a thumbnail so it starts under the text. */
  dividerIndent?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A row that runs full bleed, so its pressed highlight goes edge to edge while its content stays in the
 *  gutter. Lay out whatever goes inside; the row only brings the bleed, the press and the divider. */
export function ListRow({ divider: line, dividerIndent = 0, style, children, ...rest }: ListRowProps) {
  return (
    <Pressable {...rest} style={({ pressed }) => [styles.row, line === 'full' && divider, pressed && styles.rowPressed, style]}>
      {line === 'inset' ? <View style={[styles.insetDivider, { left: GUTTER + dividerIndent }]} /> : null}
      {children}
    </Pressable>
  );
}

/** A row you swipe left to show Delete, like Mail: tap Delete (or swipe all the way) to remove it. It runs
 *  full bleed, so the red reaches the screen's edge, while the row keeps its gutter. Red is the system's
 *  destructive colour, the one place it appears in a list. */
export function SwipeToDelete({ onDelete, children }: { onDelete: () => void; children: ReactNode }) {
  return (
    <ReanimatedSwipeable
      friction={1.4}
      rightThreshold={44}
      overshootRight={false}
      containerStyle={styles.swipe}
      childrenContainerStyle={styles.swipeRow}
      renderRightActions={(_progress, _translation, swipeable) => (
        <Pressable
          onPress={() => {
            swipeable.close();
            onDelete();
          }}
          accessibilityRole="button"
          accessibilityLabel="Delete"
          style={({ pressed }) => [styles.swipeDelete, pressed && styles.pressed]}>
          <Text style={styles.swipeDeleteText}>Delete</Text>
        </Pressable>
      )}>
      {children}
    </ReanimatedSwipeable>
  );
}

/** The chevron at the end of a row that opens a page. */
export function Chevron() {
  return <Icon name="next" size={16} color={colors.quaternary} strokeWidth={2} />;
}

/* ---------- Empty ---------- */

/** An empty list: one line and the one useful action, never "0 trails". */
/**
 * Nothing here yet: one regular line (not bold, so it doesn't compete with the names and headings around it)
 * and a grey pill to go do it, like Directions on the trail page. Never a full-width black button: that's
 * the screen's one main action, and an empty list isn't it.
 */
export function EmptyState({ title, action = 'Find a trail', onAction = () => router.navigate('/trails'), style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.empty, style]}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <PillButton label={action} onPress={onAction} />
    </View>
  );
}

const styles = StyleSheet.create({
  swipe: { marginHorizontal: -GUTTER },
  swipeRow: { paddingHorizontal: GUTTER, backgroundColor: colors.white },
  swipeDelete: { width: 88, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.error },
  swipeDeleteText: { fontSize: 15, fontWeight: '600', color: colors.white },
  head: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4 },
  headSpread: { alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  // A thumb-sized target where the title is big or asks something of you
  headTall: { minHeight: 44, alignItems: 'center' },
  // The invite keeps its 44pt target but takes a line's room, like the caption it stands in for, so the
  // readings under it don't jump when someone sets how they go
  headInvite: { gap: 6, marginVertical: -11 },
  link: { color: colors.ink },
  invite: { fontSize: 17, color: colors.navy },
  aside: { fontSize: 13, color: colors.tertiary },
  pressed: { opacity: 0.6 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 14, marginHorizontal: -GUTTER, paddingHorizontal: GUTTER },
  rowPressed: { backgroundColor: colors.fill },
  insetDivider: { position: 'absolute', top: 0, left: GUTTER, right: GUTTER, height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline },

  empty: { gap: 14, alignItems: 'flex-start' },
  emptyTitle: { fontSize: 17, lineHeight: 22, color: colors.secondary },
});
