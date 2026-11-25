// Placeholder accounts so the prototype can show the sign-in path. Any other email signs up.
export type Account = { email: string; name: string; password: string; /** Bundled image (require). */ photo?: number };

export const DEMO_ACCOUNTS: Account[] = [
  { email: 'demo@borp.org', name: 'Jesslyn Ruswan', password: 'Trails2026!', photo: require('../../assets/images/photos/loopy.jpg') },
  // BORP's coordinator: the owner of the review side (src/app/(tabs)/review.tsx)
  { email: 'bonnie@borp.org', name: 'Bonnie', password: 'Trails2026!' },
];

export const findAccount = (email: string) =>
  DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
