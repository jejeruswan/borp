import { type ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react';

import { TRAILS, type Trail } from '@/data/trails';

// Prototype-only trail list: the placeholder trails plus any added in this session, with BORP's changes
// on top (kept in memory, lost on reload). In the real app this is the trail database.
export type NewTrail = {
  name: string;
  park: string;
  city: string;
  county: string;
  surface: string;
  miles?: number;
  notes?: string;
  /** Where the surveyor pinned the trailhead. */
  lat: number;
  lng: number;
};

type TrailsState = {
  trails: Trail[];
  getTrail: (id: string) => Trail | undefined;
  /** Adds a trail at the surveyor's current location and returns it. BORP's own are confirmed straight away. */
  addTrail: (input: NewTrail, by: { email: string; admin: boolean }) => Trail;
  /** BORP's changes: status, priority, who it's assigned to, a fixed name, confirming a new one. */
  updateTrail: (id: string, patch: Partial<Trail>) => void;
  /** Takes it off the list (added by mistake, or the same trail as another). */
  removeTrail: (id: string) => void;
};

const TrailsContext = createContext<TrailsState | null>(null);

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const day = (iso: string) => new Date(`${iso}T12:00:00`).getTime();

// Prototype: two trails people added from the app that BORP hasn't confirmed. One is a real new trail with a
// sloppy name to fix; the other is Jewel Lake Boardwalk again under another name, to merge away.
const ADDED_BY_PEOPLE: Trail[] = [
  {
    id: 'arrowhead-marsh-added',
    name: 'arrowhead marsh path',
    park: 'MLK Jr Shoreline',
    city: 'Oakland, CA',
    county: 'Alameda',
    miles: 1.4,
    gainFt: 0,
    lat: 37.7466,
    lng: -122.2033,
    surface: 'Paved, boardwalk',
    status: 'never',
    seed: 12,
    elevFt: 0,
    addedNotes: 'Starts at the parking lot off Swan Way. Boardwalk out to the marsh lookout.',
    isNew: true,
    addedBy: 'sam.whitfield@example.com',
    addedAt: day('2026-10-30'),
  },
  {
    id: 'jewel-lake-loop-added',
    name: 'Jewel lake loop',
    park: 'Tilden',
    city: 'Berkeley, CA',
    county: 'Contra Costa',
    miles: 1.1,
    gainFt: 0,
    lat: 37.9108,
    lng: -122.2671,
    surface: 'Boardwalk',
    status: 'never',
    seed: 5,
    elevFt: 0,
    addedNotes: 'Couldn’t find it in the app. The boardwalk one by the nature center.',
    isNew: true,
    addedBy: 'jordan.lee@example.com',
    addedAt: day('2026-11-02'),
  },
];

// Prototype: BORP has already asked for a few trails, so the volunteer side shows what assigned looks like
const START: Record<string, Partial<Trail>> = {
  'jewel-lake': { priority: true, assignee: 'demo@borp.org' },
  'muir-woods': { priority: true },
  'quarry-lakes': { assignee: 'maya.chen@example.com' },
};

export function TrailsProvider({ children }: { children: ReactNode }) {
  const [added, setAdded] = useState<Trail[]>(ADDED_BY_PEOPLE);
  const [changes, setChanges] = useState<Record<string, Partial<Trail>>>(START);
  const [removed, setRemoved] = useState<string[]>([]);

  const addTrail = useCallback((input: NewTrail, by: { email: string; admin: boolean }) => {
    const trail: Trail = {
      id: `${slug(input.name)}-${Date.now().toString(36)}`,
      name: input.name.trim(),
      park: input.park.trim() || input.name.trim(),
      city: input.city.trim(),
      county: input.county.trim(),
      miles: input.miles ?? 0,
      gainFt: 0, // unknown until surveyed
      lat: input.lat,
      lng: input.lng,
      surface: input.surface,
      status: 'never',
      seed: Math.floor(Math.random() * 50),
      elevFt: 0,
      addedNotes: input.notes?.trim() || undefined,
      isNew: !by.admin,
      addedBy: by.email,
      addedAt: Date.now(),
    };
    setAdded(list => [trail, ...list]);
    return trail;
  }, []);

  const updateTrail = useCallback((id: string, patch: Partial<Trail>) => setChanges(c => ({ ...c, [id]: { ...c[id], ...patch } })), []);
  const removeTrail = useCallback((id: string) => setRemoved(r => [...r, id]), []);

  const value = useMemo(() => {
    const trails = [...added, ...TRAILS].filter(t => !removed.includes(t.id)).map(t => (changes[t.id] ? { ...t, ...changes[t.id] } : t));
    return { trails, getTrail: (id: string) => trails.find(t => t.id === id), addTrail, updateTrail, removeTrail };
  }, [added, changes, removed, addTrail, updateTrail, removeTrail]);

  return <TrailsContext.Provider value={value}>{children}</TrailsContext.Provider>;
}

export function useTrails() {
  const ctx = useContext(TrailsContext);
  if (!ctx) throw new Error('useTrails must be used inside <TrailsProvider>');
  return ctx;
}
