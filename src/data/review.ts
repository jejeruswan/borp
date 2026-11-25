// BORP's side of a survey, as plain functions: what the trail page will say once a survey is published,
// and how two surveys of the same trail fold into one. No React here, so it's easy to test and to move to
// the server later.
import type { Fix, Pin, Submission, TrailheadAnswers } from '@/state/survey';
import { DIDNT_CHECK, NOT_SURE, TRAILHEAD_QUESTIONS, formatPinValue, pinKind } from './survey';
import { type Condition, type Trail, type TrailheadItem, type TrailheadKey, cross, grade, obstacles, surface, width } from './trails';

/* ---------- Publishing ---------- */

/** A trailhead answer as the trail page shows it: "Fountain · Seated height", in the trail data's words. */
export function trailheadItem(key: TrailheadKey, answer: string): TrailheadItem {
  const item = (value: string, detail: string, mark: 'ok' | 'warn'): TrailheadItem => ({ value, detail, mark, answer });
  if (answer === NOT_SURE) return item('Not checked', '', 'ok');
  switch (key) {
    case 'parking':
      return answer === 'Van accessible' ? item('Accessible', 'Van space', 'ok') : answer === 'None' ? item('None', 'No accessible spaces', 'warn') : item('Accessible', 'No van space', 'warn');
    case 'restroom':
      return answer === 'Accessible' ? item('Accessible', 'At trailhead', 'ok') : answer === 'None' ? item('None', '', 'warn') : item('Not accessible', '', 'warn');
    case 'sign':
      return answer === 'Full info' ? item('Full access info', 'Grade, surface, width', 'ok') : answer === 'No sign' ? item('No sign', '', 'warn') : item('No access info', 'Length only', 'warn');
    case 'water':
      return answer === 'Seated height' ? item('Fountain', 'Seated height', 'ok') : answer === 'None' ? item('None', 'Bring water', 'warn') : item('Fountain', 'Standing only', 'warn');
  }
}

const measured = (pins: Pin[], kind: Pin['kind']) => pins.filter(p => p.kind === kind && p.value !== undefined) as (Pin & { value: number })[];

/**
 * The trail as it'll read once this survey is published: the worst reading of each kind (narrowest,
 * steepest, highest), its surfaces, the trailhead answers, and "Up to date" with this month. Anything the
 * survey didn't cover keeps what the trail already said.
 */
export function publishedTrail(trail: Trail, fix: Fix, recheck: Record<string, string> = {}): Trail {
  const pins = fix.pins;
  const keep = (icon: Condition['icon']) => trail.conditions?.find(c => c.icon === icon);
  const widths = measured(pins, 'width');
  const grades = measured(pins, 'grade');
  const tilts = measured(pins, 'cross');
  const surfaces = [...new Set(pins.filter(p => p.kind === 'surface' && p.choice).map(p => p.choice!))];
  const loose = pins.some(p => p.kind === 'surface' && pinKind('surface').choices?.find(c => c.label === p.choice)?.mark === 'warn');
  const bumps = measured(pins, 'obstacle').sort((a, b) => b.value - a.value);
  const highest = bumps[0];

  const conditions = [
    widths.length ? width(Math.min(...widths.map(p => p.value))) : keep('width'),
    grades.length ? grade(Math.max(...grades.map(p => p.value))) : keep('slope'),
    tilts.length ? cross(Math.max(...tilts.map(p => p.value))) : keep('cross'),
    surfaces.length ? surface(sentence(surfaces), loose ? 'Loose in places' : 'Firm and stable', loose ? 'warn' : 'ok') : keep('surface'),
    highest && highest.value >= 2
      ? obstacles(`${highest.choice ?? 'Obstacle'} at mile ${highest.mi.toFixed(1)}`, `${highest.value} in high`, 'warn')
      : recheck.Obstacles === 'Gone' || bumps.length
        ? obstacles()
        : keep('rock'),
  ].filter(Boolean) as Condition[];

  const answers = Object.fromEntries(
    TRAILHEAD_QUESTIONS.map(q => {
      const answer = fix.trailhead[q.key];
      const item = answer ? trailheadItem(q.key, answer) : trail.trailhead?.[q.key];
      return [q.key, item ?? trailheadItem(q.key, NOT_SURE)];
    }),
  ) as Record<TrailheadKey, TrailheadItem>;

  return {
    ...trail,
    status: 'current',
    last: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    age: undefined,
    isNew: false,
    priority: false,
    surface: surfaces.length ? sentence(surfaces) : trail.surface,
    conditions,
    trailhead: answers,
  };
}

/** "Boardwalk, compacted gravel": one line, capital only at the start, like the trail data. */
function sentence(words: string[]) {
  const line = words.map((w, i) => (i ? w[0].toLowerCase() + w.slice(1) : w)).join(', ');
  return line[0].toUpperCase() + line.slice(1);
}

/* ---------- What BORP changed ---------- */

/** What a pin said when it was sent, if BORP has changed it since: "31 in". */
export function pinWas(sub: Submission, pin: Pin) {
  const sent = sub.pins.find(p => p.id === pin.id);
  if (!sent) return undefined;
  const before = `${sent.kind ? pinKind(sent.kind).label : 'Voice pin'}, ${formatPinValue(sent)}`;
  const now = `${pin.kind ? pinKind(pin.kind).label : 'Voice pin'}, ${formatPinValue(pin)}`;
  return before === now && (sent.note ?? '') === (pin.note ?? '') ? undefined : sent.kind === pin.kind ? formatPinValue(sent) : before;
}

/* ---------- Two surveys of one trail ---------- */

export type PinPair = { a: Pin; b: Pin; same: boolean };

/**
 * Pins from two surveys that look like the same spot: the same kind, close together along the trail. The
 * closest match wins; pins with no match are just both kept. `same` = they read the same, nothing to pick.
 */
export function pairPins(a: Pin[], b: Pin[], miles: number) {
  const near = Math.max(0.15, miles * 0.06);
  const left = [...b];
  const pairs: PinPair[] = [];
  const onlyA: Pin[] = [];
  for (const p of a) {
    const match = left
      .filter(q => q.kind && q.kind === p.kind && Math.abs(q.mi - p.mi) <= near)
      .sort((x, y) => Math.abs(x.mi - p.mi) - Math.abs(y.mi - p.mi))[0];
    if (!match) {
      onlyA.push(p);
      continue;
    }
    left.splice(left.indexOf(match), 1);
    pairs.push({ a: p, b: match, same: formatPinValue(p) === formatPinValue(match) });
  }
  return { pairs, onlyA, onlyB: left };
}

/** Trailhead questions the two surveys answered differently. */
export function trailheadConflicts(a: TrailheadAnswers, b: TrailheadAnswers) {
  return TRAILHEAD_QUESTIONS.filter(q => a[q.key] && b[q.key] && a[q.key] !== b[q.key] && b[q.key] !== NOT_SURE && a[q.key] !== NOT_SURE);
}

/**
 * Folds survey `b` into `a`: the picked reading for each pair (a's when it wasn't asked), every other pin
 * from both, renumbered along the trail; the picked trailhead answers; both notes. b's pin ids get its
 * survey id in front, since both surveys number their pins p1, p2…
 */
export function mergeSurveys(a: Submission, b: Submission, picks: { pins: Record<string, 'a' | 'b'>; trailhead: Partial<Record<TrailheadKey, string>> }, miles: number): Fix {
  const fa = a.fix ?? { pins: a.pins, trailhead: a.trailhead, note: a.note, blurs: {}, hidden: [] };
  const fb = b.fix ?? { pins: b.pins, trailhead: b.trailhead, note: b.note, blurs: {}, hidden: [] };
  const fromB = (p: Pin): Pin => ({ ...p, id: `${b.id}:${p.id}` });
  const { pairs, onlyA, onlyB } = pairPins(fa.pins, fb.pins, miles);
  const pins = [...pairs.map(pr => (picks.pins[pr.a.id] === 'b' ? fromB(pr.b) : pr.a)), ...onlyA, ...onlyB.map(fromB)]
    .sort((x, y) => x.mi - y.mi)
    .map((p, i) => ({ ...p, n: i + 1 }));
  const trailhead: TrailheadAnswers = {};
  for (const q of TRAILHEAD_QUESTIONS) {
    const pick = picks.trailhead[q.key];
    const either = [fa.trailhead[q.key], fb.trailhead[q.key]].find(x => x && x !== NOT_SURE && x !== DIDNT_CHECK);
    trailhead[q.key] = pick ?? either ?? fa.trailhead[q.key] ?? fb.trailhead[q.key];
  }
  const rekey = (rec: Record<string, unknown[]>) => Object.fromEntries(Object.entries(rec).map(([k, v]) => [`${b.id}:${k}`, v]));
  return {
    pins,
    trailhead,
    note: [fa.note, fb.note].filter(Boolean).join('\n\n') || undefined,
    blurs: { ...fa.blurs, ...(rekey(fb.blurs) as Fix['blurs']) },
    hidden: [...fa.hidden, ...fb.hidden.map(k => `${b.id}:${k}`)],
  };
}
