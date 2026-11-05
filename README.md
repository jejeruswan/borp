# borp

Prototype of BORP's trail-accessibility survey app, built with React Native (Expo SDK 57, Expo Router).
Front end only: placeholder data, no backend.

## Run it

```sh
npm install
npx expo start
```

Scan the QR code with your iPhone camera to open it in Expo Go, or press `i` for the iOS simulator / `w` for a browser.

## Auth flow

```
Welcome ─┬─ Continue with Google ───────────────────────────────► Profile ─► done
         └─ Continue with Email ─► Email ─┬─ new email ─► Check email ─► Set password ─► Profile ─► done
                                          └─ has account ─► Sign in ─► done
                                                              └─ Forgot password? ─► Check email ─► New password ─► done
```

Demo account for the sign-in path (any other email goes through sign up):

| Email | Password |
| --- | --- |
| `demo@borp.org` | `Trails2026!` |

In the prototype, "Open email app" stands in for tapping the magic link.

## Trails

After signing in you land on the trail list. Tap a trail for its details, or tap **+** at the bottom right to add a
trail that isn't in the list. New trails start as "Not surveyed"; "Use my current location" is simulated in the prototype.

## Where things live

- `src/app/` — screens, one file per route: `index` (welcome + logo intro), `email`, `sign-in`, `check-email`, `password`, `profile`, `trails` (trail list), `trail/[id]` (trail details), `add-trail` (add a new trail, opens as a sheet)
- `src/state/trails.tsx` — the trail list in memory: placeholder trails plus any added with the + button (cleared on reload)
- `src/components/logo/` — the Borp logo as vector parts (`paths.ts`, `parts.tsx`), the static logo, the rolling-logo intro and the loader (`rolling-loader.tsx`)
- `src/components/ui.tsx` — shared screen shell, buttons, text fields, links
- `src/data/accounts.ts` — placeholder accounts
- `src/theme.ts` — colors, type and spacing from the Figma file
