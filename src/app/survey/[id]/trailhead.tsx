// At the trailhead (step 2 of 3) — not in Figma yet. Four quick taps (parking, restroom, sign, water).
// On a resurvey, the last survey's answer is shaded a darker grey with a clock turning back, so a change shows
// at a glance; one line under the title says so, since a first-time resurveyor wouldn't guess what the shading means.
// The ? beside each name opens a one-line how-to for non-experts. Tapping a chosen answer again clears it.
// No boxes: each check is a heading, its answers and a hairline. Things the last survey flagged carry
// a navy "Re-check" eyebrow above the name, like a trail's status. The black camera and mic beside each check
// add a photo or a voice note (tap to start, tap to stop); they show up under the answers once there are any.
// The bottom button fills a quarter per answer and counts them, so it's clear all four unlock it.
// The same checks open again from the session (trailhead-edit.tsx) if you find out more on the trail.
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { SurveyScreen } from '@/components/survey/parts';
import { TrailheadCheck } from '@/components/survey/trailhead-check';
import { Button } from '@/components/ui';
import { TRAILHEAD_QUESTIONS } from '@/data/survey';
import { NO_EVIDENCE, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';

export default function TrailheadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trail = useTrails().getTrail(id);
  const { drafts, answerTrailhead, draftMedia, updateTrailheadMedia, startSession } = useSurvey();
  if (!trail) return null;
  const answers = drafts[trail.id] ?? {};
  const total = TRAILHEAD_QUESTIONS.length;
  const answered = TRAILHEAD_QUESTIONS.filter(q => answers[q.key]).length;
  const left = total - answered;

  const start = () => {
    startSession(trail.id);
    router.push({ pathname: '/survey/[id]/session', params: { id } });
  };

  return (
    <SurveyScreen
      step={2}
      title="At the trailhead"
      subtitle={trail.status === 'due' && trail.trailhead ? "The last survey's answers are shaded." : undefined}
      cta={
        <Button
          label={left > 0 ? `${answered} of ${total} answered` : 'Start the trail'}
          disabled={left > 0}
          progress={answered / total}
          accessibilityLabel={left > 0 ? `Start the trail, ${answered} of ${total} answered` : undefined}
          accessibilityHint={left > 0 ? `Answer ${left} more first` : undefined}
          onPress={start}
          size="large"
        />
      }>
      <View>
        {TRAILHEAD_QUESTIONS.map((q, i) => (
          <TrailheadCheck
            key={q.key}
            q={q}
            trail={trail}
            first={i === 0}
            value={answers[q.key]}
            onChange={v => answerTrailhead(trail.id, q.key, v)}
            media={draftMedia[trail.id]?.[q.key] ?? NO_EVIDENCE}
            onMedia={update => updateTrailheadMedia(trail.id, q.key, update)}
          />
        ))}
      </View>
    </SurveyScreen>
  );
}
