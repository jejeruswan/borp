// Placeholder people for BORP's side of the app: everyone who has surveyed, which of them volunteer with
// BORP, who asked to, and who can review surveys. Names and emails are made up for the prototype (except
// the demo accounts in src/data/accounts.ts). In the real app these are the profiles table plus a role.

/** borp = a volunteer affiliated with BORP. public = anyone who downloaded the app and surveys. */
export type Affiliation = 'borp' | 'public';

export type Person = {
  /** Also their id: submissions, assignments and admin access point at it. */
  email: string;
  name: string;
  /** Bundled image (require). */
  photo?: number;
  affiliation: Affiliation;
  /** Month they joined the app, e.g. "Apr 2025". */
  since: string;
  /** Month BORP took them on as a volunteer. */
  borpSince?: string;
  /** They asked to volunteer with BORP and haven't heard back yet. */
  request?: { at: number; note?: string };
  /** How they'd like BORP to reach them, given when they asked to volunteer. Kept once approved. */
  contact?: Contact;
  /** Last time they did anything in the app. */
  activeAt: number;
};

export type ContactMethod = 'email' | 'phone';
export type Contact = { method: ContactMethod; value: string };

/** owner = the one who can give and take away access (Bonnie). admin = can review and manage. */
export type AdminRole = 'owner' | 'admin';
export type Admin = { email: string; role: AdminRole; addedAt: number };

const day = (iso: string) => new Date(`${iso}T12:00:00`).getTime();

export const BONNIE = 'bonnie@borp.org';
export const JESSLYN = 'demo@borp.org';

export const PEOPLE: Person[] = [
  { email: JESSLYN, name: 'Jesslyn Ruswan', photo: require('../../assets/images/photos/loopy.jpg'), affiliation: 'public', since: 'Apr 2025', activeAt: day('2026-10-25') },
  { email: BONNIE, name: 'Bonnie', affiliation: 'borp', since: 'Jan 2025', borpSince: 'Jan 2025', activeAt: day('2026-11-20') },
  {
    email: 'maya.chen@example.com',
    name: 'Maya Chen',
    affiliation: 'borp',
    since: 'Feb 2025',
    borpSince: 'Mar 2025',
    activeAt: day('2026-10-26'),
    contact: { method: 'email', value: 'maya.chen@example.com' },
  },
  { email: 'daniel.ortiz@example.com', name: 'Daniel Ortiz', affiliation: 'public', since: 'Aug 2026', activeAt: day('2026-10-27') },
  { email: 'priya.nair@example.com', name: 'Priya Nair', affiliation: 'borp', since: 'May 2025', borpSince: 'Jun 2025', activeAt: day('2026-10-24') },
  { email: 'sam.whitfield@example.com', name: 'Sam Whitfield', affiliation: 'public', since: 'Oct 2026', activeAt: day('2026-10-30') },
  {
    email: 'rosa.delgado@example.com',
    name: 'Rosa Delgado',
    affiliation: 'public',
    since: 'Sep 2026',
    activeAt: day('2026-11-18'),
    request: { at: day('2026-11-18'), note: 'I use a power chair and live near Lake Chabot. Happy to take trails in the East Bay.' },
    contact: { method: 'phone', value: '(510) 555-0142' },
  },
  {
    email: 'theo.brooks@example.com',
    name: 'Theo Brooks',
    affiliation: 'public',
    since: 'Oct 2026',
    activeAt: day('2026-11-21'),
    request: { at: day('2026-11-21'), note: 'Free most weekends. I push a manual chair.' },
    contact: { method: 'email', value: 'theo.brooks@example.com' },
  },
  { email: 'alex.kim@example.com', name: 'Alex Kim', affiliation: 'borp', since: 'Mar 2025', borpSince: 'Apr 2025', activeAt: day('2026-06-02') },
  { email: 'jordan.lee@example.com', name: 'Jordan Lee', affiliation: 'public', since: 'Jul 2026', activeAt: day('2026-09-14') },
];

/** Bonnie has every kind of access and decides who else gets it, like the owner of a shared doc. */
export const ADMINS: Admin[] = [{ email: BONNIE, role: 'owner', addedAt: day('2025-01-06') }];

/** "Maya Chen" → "Maya C.": enough to tell people apart in a list, without the full name everywhere. */
export const shortName = (name: string) => {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0]}.` : first;
};
