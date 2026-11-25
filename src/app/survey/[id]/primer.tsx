// First-time primer — not in Figma yet. Three swipeable cards shown before someone's first survey
// (and again from the ? on Get ready). Skippable: it explains, it doesn't gatekeep.
// Each card shows the real thing it talks about, not a glyph in a tinted circle: the pins as they sit
// on the map (the three examples the card names), the guidelines as plain rows, the session's mic button.
// The guidelines card has no art: its rows are the picture, and an empty band read as a missing image.
import { type ComponentRef, useRef, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';

import { BackButton } from '@/components/layout';
import { divider } from '@/components/list';
import { surveyStyles } from '@/components/survey/parts';
import { PinBubble } from '@/components/survey/session-map';
import { Icon, type IconName } from '@/components/trails/icons';
import { Button } from '@/components/ui';
import { PRIMER, type PrimerCard } from '@/data/survey';
import { useSurvey } from '@/state/survey';
import { GUTTER, colors, type } from '@/theme';

export default function PrimerScreen() {
  // review = opened again from Get ready, so finishing goes back instead of forward
  const { id, review } = useLocalSearchParams<{ id: string; review?: string }>();
  const { markPrimerSeen } = useSurvey();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const last = page === PRIMER.length - 1;

  const finish = () => {
    markPrimerSeen();
    if (review) router.back();
    else router.replace({ pathname: '/survey/[id]', params: { id } });
  };
  const next = () => (last ? finish() : pager.current?.scrollTo({ x: (page + 1) * width, animated: true }));
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPage(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={32}
        style={styles.flex}>
        {PRIMER.map(card => (
          <ScrollView key={card.title} style={{ width }} contentContainerStyle={[styles.page, { paddingTop: insets.top + 88 }]} showsVerticalScrollIndicator={false}>
            <Card card={card} />
          </ScrollView>
        ))}
      </ScrollView>

      <BackButton />
      {!last ? (
        <Pressable onPress={finish} hitSlop={10} accessibilityRole="button" style={[styles.skip, { top: insets.top + 14 }]}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      ) : null}

      <View style={[styles.cta, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.dots} accessible accessibilityLabel={`Card ${page + 1} of ${PRIMER.length}`}>
          {PRIMER.map((c, i) => (
            <View key={c.title} style={[styles.dot, i === page && styles.dotOn]} />
          ))}
        </View>
        <Button label={last ? (review ? 'Got it' : 'Get ready') : 'Next'} onPress={next} />
      </View>
    </View>
  );
}

// The pins the first card names: a narrow spot, a steep stretch, a fallen tree
const EXAMPLE_PINS: IconName[] = ['width', 'slope', 'rock'];

/** What the card is about, as it looks in the survey. The guidelines card's rows are its picture. */
function Art({ icon }: { icon: IconName }) {
  if (icon === 'mic')
    return (
      <View style={styles.mic}>
        <Icon name="mic" size={26} color={colors.ink} strokeWidth={1.8} />
      </View>
    );
  if (icon === 'trails')
    return (
      <View style={styles.pins}>
        {EXAMPLE_PINS.map(p => (
          <PinBubble key={p} icon={p} size={48} />
        ))}
      </View>
    );
  return null;
}

function Card({ card }: { card: PrimerCard }) {
  return (
    <View style={styles.card}>
      {card.standards ? null : (
        <View style={styles.art} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Art icon={card.icon} />
        </View>
      )}
      <Text style={type.title} accessibilityRole="header">
        {card.title}
      </Text>
      <Text style={styles.body}>{card.body}</Text>
      {card.standards ? (
        <View style={styles.standards}>
          {card.standards.map((s, i) => (
            <View key={s.label} style={[styles.row, i > 0 && divider]} accessible accessibilityLabel={`${s.label}, ${s.value}`}>
              <View style={styles.glyph}>
                <Icon name={s.icon} size={24} color={colors.ink} strokeWidth={1.5} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{s.label}</Text>
                <Text style={type.rowDetail}>{s.value}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.white },
  page: { paddingHorizontal: GUTTER, paddingBottom: 160 },
  card: { gap: 12 },
  art: { height: 64, justifyContent: 'center', marginBottom: 20 },
  pins: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  // The session's mic button, at its size
  mic: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fill },
  body: { fontSize: 17, lineHeight: 24, color: colors.secondary },
  // Plain rows like Get ready's lists, no box: icon, what it is, the guideline under it
  standards: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 10 },
  glyph: { width: 24, alignItems: 'center' },
  rowTitle: { fontSize: 17, lineHeight: 22, color: colors.ink },
  skip: { position: 'absolute', right: 24 },
  skipText: { ...surveyStyles.link, textDecorationLine: 'none' },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: GUTTER, gap: 18, backgroundColor: colors.white },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.disabled },
  dotOn: { width: 18, backgroundColor: colors.ink },
});
