// What you sent, in the order you'd ask: where is it with BORP (the three steps, BORP's note on the step it
// came with, and any replies under it), then the route with your pins and the list mirroring it, then the
// trailhead and your note. Shared by a survey opened from the profile and the screen right after Send, so
// the review you see the moment you send is the same one you'll find later. The pins and the trailhead read as
// one list (same columns, 15 semibold, hairlines under the words); the map takes the route's shape; ~40 of
// white between sections, like the profile.
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Section, divider } from '@/components/list';
import { Composer, Thread } from '@/components/messages';
import { PhotoThumb, VoiceNoteRow } from '@/components/survey/media';
import { RouteOverview, sessionMap } from '@/components/survey/session-map';
import { NextSteps, PIN_COLUMN, PIN_TEXT_X, PinRow } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { TRAILHEAD_QUESTIONS, pinIcon, pinMark } from '@/data/survey';
import type { Trail } from '@/data/trails';
import { type Submission, type TrailheadAnswers, type TrailheadMedia, useSurvey } from '@/state/survey';
import { GUTTER, colors } from '@/theme';

/** 52 min, 1 h 05 min */
export function formatDuration(ms: number) {
  const m = Math.max(1, Math.round(ms / 60_000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

/** `2.4 mi · 52 min · 7 pins`, under the trail name. */
export function submissionSummary(sub: Submission) {
  const pins = sub.pins.length;
  return [`${sub.miles.toFixed(1)} mi`, formatDuration(sub.elapsed), pins && `${pins} ${pins === 1 ? 'pin' : 'pins'}`].filter(Boolean).join(' · ');
}

export function SubmissionBody({ sub, trail }: { sub: Submission; trail: Trail }) {
  const { width } = useWindowDimensions();
  const { sendMessage } = useSurvey();
  const pins = sub.pins.length;
  // A conversation once BORP has written; until then there's nothing to reply to
  const talking = !!sub.review || !!sub.messages?.length;

  return (
    <View style={styles.body}>
      {/* Replies carry on right under BORP's note, on the step it came with */}
      <NextSteps
        status={sub.status}
        sentAt={sub.sentAt}
        reviewedAt={sub.review?.at}
        note={sub.review?.note}
        thread={
          talking ? (
            <>
              {sub.messages?.length ? <Thread messages={sub.messages} mine="surveyor" theirName="BORP" /> : null}
              {sub.status === 'changes' || sub.messages?.length ? (
                <Composer placeholder="Reply to BORP" accessibilityLabel="Reply to BORP" onSend={text => sendMessage(sub.id, 'surveyor', text)} />
              ) : null}
            </>
          ) : undefined
        }
      />

      {pins ? (
        <Section title="Your pins" gap={16}>
          <View style={styles.map} accessible accessibilityLabel={`Map of ${trail.name} with your ${pins} pins, listed below`}>
            {/* No height: the frame takes the route's shape, so a wide route doesn't push the list off screen */}
            <RouteOverview
              trailId={trail.id}
              trace={sessionMap(trail.id).route}
              pins={sub.pins.map(p => ({ id: p.id, n: p.n, x: p.x, y: p.y, icon: p.kind ? pinIcon(p.kind) : undefined, mark: pinMark(p), needsDetails: !p.kind }))}
              width={width - GUTTER * 2}
            />
          </View>
          <View>
            {sub.pins.map((p, i) => (
              <PinRow key={p.id} pin={p} divider={i > 0 && 'inset'} />
            ))}
          </View>
        </Section>
      ) : null}

      <Section title="At the trailhead" gap={4}>
        <TrailheadList answers={sub.trailhead} media={sub.trailheadMedia} />
      </Section>

      {sub.note || sub.voice.length ? (
        <Section title="Your note" gap={16}>
          {sub.note ? <Text style={styles.note}>{sub.note}</Text> : null}
          {sub.voice.map((v, i) => (
            <VoiceNoteRow key={v.uri} note={v} index={i} />
          ))}
        </Section>
      ) : null}
    </View>
  );
}

/** The four trailhead answers as one list with the pins': glyph in the bubbles' column, the answer where the
 *  pin names start (it says what it is next to its icon, "Van accessible", so no label column), a hairline
 *  under the words, and a photo or voice note hanging under the answer it's about. */
export function TrailheadList({ answers, media }: { answers: TrailheadAnswers; media?: TrailheadMedia }) {
  return (
    <View>
      {TRAILHEAD_QUESTIONS.map((q, i) => {
        const extra = media?.[q.key];
        const answer = answers[q.key];
        return (
          <View key={q.key} style={styles.thItem}>
            {i > 0 ? <View style={styles.thDivider} /> : null}
            <View style={styles.th} accessible accessibilityLabel={`${q.label}: ${answer ?? 'not answered'}`}>
              <View style={styles.thGlyph}>
                <Icon name={q.key} size={24} color={colors.ink} strokeWidth={1.5} />
              </View>
              <Text style={[styles.thValue, !answer && styles.thNone]}>{answer ?? 'Not answered'}</Text>
            </View>
            {extra?.photos.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thMedia} contentContainerStyle={styles.thPhotos}>
                {extra.photos.map(uri => (
                  <PhotoThumb key={uri} uri={uri} />
                ))}
              </ScrollView>
            ) : null}
            {extra?.voice.map((v, j) => (
              <View key={v.uri} style={styles.thMedia}>
                <VoiceNoteRow note={v} index={j} />
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // ~40 of white between sections, like the profile: the rows' 12 padding (the steps' 20) makes up the rest
  body: { gap: 24 },
  map: { marginBottom: 4 },

  thItem: { paddingBottom: 12 },
  thDivider: { ...divider, position: 'absolute', top: 0, left: PIN_TEXT_X, right: 0 },
  th: { flexDirection: 'row', alignItems: 'center', gap: PIN_TEXT_X - PIN_COLUMN, minHeight: 44, paddingTop: 12 },
  thGlyph: { width: PIN_COLUMN, alignItems: 'center' },
  thMedia: { marginLeft: PIN_TEXT_X, marginTop: 8 },
  thPhotos: { gap: 12 },
  // The pin rows' name style, as the trail page's trailhead values match its spots
  thValue: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink },
  thNone: { color: colors.tertiary, fontWeight: '400' },

  note: { fontSize: 17, lineHeight: 24, color: colors.ink },
});
