import { type ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react';

import { ADMINS, type Admin, type Affiliation, type Contact, PEOPLE, type Person } from '@/data/people';
import { useAccount } from '@/state/account';

// Prototype-only: who's who on BORP's side, kept in memory (lost on reload). In the real app this is the
// profiles table with a role column, and adding someone's email gives them access the next time they open
// the app, like sharing a Google Doc.

type BorpState = {
  people: Person[];
  /** Anyone by email; undefined for an email nobody has signed up with yet. */
  person: (email: string) => Person | undefined;
  /** The signed-in person. */
  me: Person;
  admins: Admin[];
  /** Can review surveys and manage trails and volunteers. */
  isAdmin: boolean;
  /** Can also give and take away that access (Bonnie). */
  isOwner: boolean;
  addAdmin: (email: string) => void;
  removeAdmin: (email: string) => void;
  /** Asks to volunteer with BORP, with how to reach them; BORP sees it on their side. */
  requestToJoin: (contact: Contact, note?: string) => void;
  cancelRequest: () => void;
  /** BORP's answer to a request, or a change later on (the switch on a volunteer's page). */
  setAffiliation: (email: string, affiliation: Affiliation) => void;
  decline: (email: string) => void;
};

const BorpContext = createContext<BorpState | null>(null);

const thisMonth = () => new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function BorpProvider({ children }: { children: ReactNode }) {
  const { user } = useAccount();
  const [people, setPeople] = useState<Person[]>(PEOPLE);
  const [admins, setAdmins] = useState<Admin[]>(ADMINS);

  // Someone who signed up in this session isn't in the list until they do something BORP sees
  const me = useMemo<Person>(
    () =>
      people.find(p => same(p.email, user.email)) ?? {
        email: user.email,
        name: user.name,
        photo: typeof user.photo === 'number' ? user.photo : undefined,
        affiliation: 'public',
        since: user.since,
        activeAt: 0, // set when they first do something BORP sees
      },
    [people, user],
  );
  const myAccess = admins.find(a => same(a.email, user.email));

  const upsert = useCallback((email: string, update: (p: Person) => Person, fallback: Person) => {
    setPeople(list => (list.some(p => same(p.email, email)) ? list.map(p => (same(p.email, email) ? update(p) : p)) : [...list, update(fallback)]));
  }, []);

  const requestToJoin = useCallback(
    (contact: Contact, note?: string) => {
      const at = Date.now();
      upsert(me.email, p => ({ ...p, activeAt: at, contact: { ...contact, value: contact.value.trim() }, request: { at, note: note?.trim() || undefined } }), me);
    },
    [me, upsert],
  );
  const cancelRequest = useCallback(() => upsert(me.email, ({ request: _, ...p }) => p, me), [me, upsert]);
  const setAffiliation = useCallback(
    (email: string, affiliation: Affiliation) =>
      setPeople(list => list.map(p => (same(p.email, email) ? { ...p, affiliation, borpSince: affiliation === 'borp' ? (p.borpSince ?? thisMonth()) : undefined, request: undefined } : p))),
    [],
  );
  const decline = useCallback((email: string) => setPeople(list => list.map(p => (same(p.email, email) ? { ...p, request: undefined } : p))), []);

  const addAdmin = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    setAdmins(list => (list.some(a => same(a.email, clean)) ? list : [...list, { email: clean, role: 'admin', addedAt: Date.now() }]));
  }, []);
  const removeAdmin = useCallback((email: string) => setAdmins(list => list.filter(a => a.role === 'owner' || !same(a.email, email))), []);

  const value = useMemo<BorpState>(
    () => ({
      people,
      person: email => people.find(p => same(p.email, email)),
      me,
      admins,
      isAdmin: !!myAccess,
      isOwner: myAccess?.role === 'owner',
      addAdmin,
      removeAdmin,
      requestToJoin,
      cancelRequest,
      setAffiliation,
      decline,
    }),
    [people, me, admins, myAccess, addAdmin, removeAdmin, requestToJoin, cancelRequest, setAffiliation, decline],
  );
  return <BorpContext.Provider value={value}>{children}</BorpContext.Provider>;
}

export function useBorp() {
  const ctx = useContext(BorpContext);
  if (!ctx) throw new Error('useBorp must be used inside <BorpProvider>');
  return ctx;
}
