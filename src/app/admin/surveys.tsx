// Every survey, for BORP — not in Figma yet. The Review tab's pills are what's waiting on BORP right now; this is
// the archive behind them, for finding one later ("what did Maya find at Lands End?"). Search by trail, park or
// who surveyed it, then which ones (all, submitted, sent back, published), newest first. Each row leads with where
// it stands. Tap one to open its review. Surveys folded into another by a merge aren't listed: the merged one is.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SubScreen } from '@/components/account/parts';
import { SURVEY_STATUS, SurveyQueueRow, useNames } from '@/components/admin/parts';
import { Segmented } from '@/components/trails/segmented';
import { SearchBar } from '@/components/ui';
import { type Submission, useSurvey } from '@/state/survey';
import { useTrails } from '@/state/trails';
import { type } from '@/theme';

type Which = 'all' | 'review' | 'changes' | 'published';
const WHICH: { key: Which; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'review', label: SURVEY_STATUS.review },
  { key: 'changes', label: SURVEY_STATUS.changes },
  { key: 'published', label: SURVEY_STATUS.published },
];

export default function AdminSurveysScreen() {
  const { allSubmissions } = useSurvey();
  const { getTrail } = useTrails();
  const { full } = useNames();
  const [which, setWhich] = useState<Which>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  // What a search can match: the trail, its park and town, and everyone who surveyed it (name or email)
  const words = (s: Submission) => {
    const trail = getTrail(s.trailId);
    const who = [s.by, ...(s.coBy ?? [])];
    return [trail?.name, trail?.park, trail?.city, ...who, ...who.map(full)].join(' ').toLowerCase();
  };
  const shown = allSubmissions
    .filter(s => s.status !== 'waiting' && !s.mergedInto)
    .filter(s => which === 'all' || s.status === which)
    .filter(s => !q || words(s).includes(q))
    .sort((a, b) => b.sentAt - a.sentAt);

  return (
    <SubScreen title="Surveys">
      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search surveys" accessibilityLabel="Search surveys by trail, park or surveyor" />
        <Segmented options={WHICH} value={which} onChange={setWhich} accessibilityLabel="Which surveys" />
      </View>
      <View style={styles.list}>
        {shown.map((s, i) => (
          <SurveyQueueRow key={s.id} sub={s} divider={i > 0} status={which === 'all'} />
        ))}
        {!shown.length ? <Text style={styles.none}>{q ? 'No surveys match' : 'None yet'}</Text> : null}
      </View>
    </SubScreen>
  );
}

// The admin Trails page's spacing, so the two read as one family
const styles = StyleSheet.create({
  controls: { gap: 12, marginTop: -12 },
  list: { marginTop: -20 },
  none: { ...type.rowDetail, paddingVertical: 16 },
});
