// What you sent, in the order you'd ask: where is it with BORP (the three steps, BORP's note on the step it
// came with, and any replies under it), then the route with your pins and the list mirroring it, then the
// trailhead and your note. Shared by a survey opened from the profile and the screen right after Send, so
// the review you see the moment you send is the same one you'll find later.
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Section, divider } from '@/components/list';
import { Composer, Thread } from '@/components/messages';
import { PhotoThumb, VoiceNoteRow } from '@/components/survey/media';
import { RouteOverview, sessionMap } from '@/components/survey/session-map';
import { NextSteps, PinRow } from '@/components/survey/summary';
import { Icon } from '@/components/trails/icons';
import { TRAILHEAD_QUESTIONS, pinIcon, pinMark } from '@/data/survey';
import type { Trail } from '@/data/trails';
import { type Submission, useSurvey } from '@/state/survey';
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
    <>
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
        <Section title="Your pins">
          <View style={styles.map} accessible accessibilityLabel={`Map of ${trail.name} with your ${pins} pins, listed below`}>
            <RouteOverview
              trailId={trail.id}
              trace={sessionMap(trail.id).route}
              pins={sub.pins.map(p => ({ id: p.id, n: p.n, x: p.x, y: p.y, icon: p.kind ? pinIcon(p.kind) : undefined, mark: pinMark(p), needsDetails: !p.kind }))}
              width={width - GUTTER * 2}
              // Session maps are tall (the route runs top to bottom), so the whole route needs a tall frame
              height={Math.round((width - GUTTER * 2) * 1.1)}
            />
          </View>
          <View>
            {sub.pins.map((p, i) => (
              <PinRow key={p.id} pin={p} divider={i > 0} />
            ))}
          </View>
        </Section>
      ) : null}

      {/* The answer says what it is next to its icon ("Van accessible"), so no label column */}
      <Section title="At the trailhead">
        <View>
          {TRAILHEAD_QUESTIONS.map((q, i) => {
            const media = sub.trailheadMedia?.[q.key];
            const answer = sub.trailhead[q.key];
            return (
              <View key={q.key} style={[styles.thItem, i > 0 && divider]}>
                <View style={styles.th} accessible accessibilityLabel={`${q.label}: ${answer ?? 'not answered'}`}>
                  <Icon name={q.key} size={22} color={colors.ink} strokeWidth={1.7} />
                  <Text style={[styles.thValue, !answer && styles.thNone]}>{answer ?? 'Not answered'}</Text>
                </View>
                {media?.photos.length ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thPhotos}>
                    {media.photos.map(uri => (
                      <PhotoThumb key={uri} uri={uri} />
                    ))}
                  </ScrollView>
                ) : null}
                {media?.voice.map((v, j) => (
                  <VoiceNoteRow key={v.uri} note={v} index={j} />
                ))}
              </View>
            );
          })}
        </View>
      </Section>

      {sub.note || sub.voice.length ? (
        <Section title="Your note">
          {sub.note ? <Text style={styles.note}>{sub.note}</Text> : null}
          {sub.voice.map((v, i) => (
            <VoiceNoteRow key={v.uri} note={v} index={i} />
          ))}
        </Section>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  map: { marginBottom: 4 },

  thItem: { gap: 8, paddingBottom: 4 },
  th: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 14, paddingBottom: 10 },
  thPhotos: { gap: 12 },
  thValue: { flex: 1, fontSize: 17, color: colors.ink },
  thNone: { color: colors.tertiary },

  note: { fontSize: 17, lineHeight: 24, color: colors.ink },
});
