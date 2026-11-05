// First-time primer — not in Figma yet. Three swipeable cards shown before someone's first survey
// (and again from the ? on Get ready). Skippable: it explains, it doesn't gatekeep.
import { type ComponentRef, useRef, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';

import { CaretLeft } from '@/components/icons';
import { GUTTER, HAIR, surveyStyles } from '@/components/survey/parts';
import { Icon } from '@/components/trails/icons';
import { RoundButton } from '@/components/trails/parts';
import { Button } from '@/components/ui';
import { PRIMER, type PrimerCard } from '@/data/survey';
import { useSurvey } from '@/state/survey';
import { colors } from '@/theme';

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

      <RoundButton label="Back" onPress={() => router.back()} style={{ top: insets.top + 6, left: 16 }}>
        <CaretLeft />
      </RoundButton>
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

function Card({ card }: { card: PrimerCard }) {
  return (
    <View style={styles.card}>
      <View style={styles.art}>
        <Icon name={card.icon} size={44} color={colors.navy} strokeWidth={1.4} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {card.title}
      </Text>
      <Text style={styles.body}>{card.body}</Text>
      {card.standards ? (
        <View style={styles.standards}>
          {card.standards.map((s, i) => (
            <View key={s.label} style={[styles.row, i > 0 && styles.rowDivider]}>
              <Icon name={s.icon} />
              <Text style={styles.rowLabel}>{s.label}</Text>
              <Text style={styles.rowValue}>{s.value}</Text>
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
  card: { gap: 14 },
  art: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontSize: 28, fontWeight: '600', color: colors.ink },
  body: { fontSize: 16, lineHeight: 24, color: 'rgba(0,0,0,0.7)' },
  standards: { marginTop: 10, paddingHorizontal: 14, borderRadius: 14, ...HAIR },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  rowDivider: { borderTopWidth: 0.5, borderTopColor: colors.line },
  rowLabel: { flex: 1, fontSize: 15, color: colors.ink },
  rowValue: { fontSize: 15, fontWeight: '600', color: colors.ink },
  skip: { position: 'absolute', right: 24 },
  skipText: { ...surveyStyles.link, textDecorationLine: 'none' },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: GUTTER, gap: 18, backgroundColor: colors.white },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.disabled },
  dotOn: { width: 18, backgroundColor: colors.ink },
});
