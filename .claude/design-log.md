# Design polish log

Written by the design-polish agent (`.claude/agents/design-polish.md`), one entry per pass. Nothing here
is committed by the agent: review the diff and commit what you like.

## Queue

5. BORP's side, second look (next) — a volunteer's page is done (2026-11-25). Still unshot: the survey review
   (`admin/survey/[id]`), merge, and BORP's trail page (`admin/trail/[id]`: Status chips two plus one, "Up to date"
   alone on a row; outlined `Field`). The Review tab's Approve pill is 36 high in a 56 row (under 48); check a hitSlop.
   A non-volunteer's page (Daniel) still offers "Assign a trail" under the off switch: behaviour, so ask first.
6. Pin rows' "1 voice" (`PinSummary` in `src/components/survey/summary.tsx`): a pin with only a voice note
   reads `36 in · 1 voice` on Sent, Profile › a survey and BORP's review. "1 voice" isn't a phrase anyone says,
   and DESIGN §7 shows a pin's photo at the row's end instead of "1 photo"; a small mic glyph there (or
   "Voice note") would say it. Seen in pass 14.

7. Trail page readings vs trailhead (2026-11-24) — the trailhead's three columns are now centred with equal
   gaps (the designer asked), but the readings row up top (42 in · 7.2% · 2%) is still left-aligned with uneven
   gaps. Check whether centring it too reads better; and whether the wheelchair glyph before "Check if this
   trail works for you" still earns its place (the designer found the old line "out of the blue").
8. Checks that don't match (2026-11-24) — `GuidelineMark` is now a navy stroke check, but the re-check rows'
   `Checked()` in `pin-sheet.tsx` and other places still use the filled `CheckCircle` disc. Grep `CheckCircle`
   and check each use against the stroke check. (The session sheet's "Trailhead sign" re-check row still shows
   the navy filled disc: `p16/b/session.png`.)
9. BORP's side, after the menu rework (2026-11-24) — the Review tab's pills scroll sideways, so "Volunteer
   requests" sits half off-screen on a phone; check shorter words or a fit. The grey `SearchBar` on Volunteers
   and admin Trails shows thin white seams at the input's edges when focused (web). A request's page has a lone
   grey email beside a 72 avatar. Admin access has no search yet.
10. Empty states everywhere (2026-11-24) — `EmptyState` is now a regular grey line + grey pill (profile, Saved).
   Sweep for other empty/zero states that still use a bold line or a big black button.
11. Other note fields (2026-11-24) — the pin's note is now one line that grows; BORP's review note (96 min),
   BORP's pin note (88) and Add a trail's description (96) are still tall fixed boxes. Check which
   are the screen's main input (a tall box is fine there: BORP's note, send-back) and which are an optional extra
   that should start at one line.

12. Get ready's map and the re-check spots (2026-11-24) — Get ready's re-check rows now lead with the session's
   grey disc, but the offline map above them shows only the route. Drawing the open spots on it (grey, as on the
   session and the wrap-up) would let the rows mirror the map before the walk too. Check it doesn't fight the
   download veil (it pulls back left to right over the map): the spots would show only once downloaded, or sit
   above the veil.
13. Dividers in the session sheet and the wrap-up (2026-11-24) — a sent survey's pin rows now start their hairline
   under the words (`PinRow divider="inset"`), as the trail page and profile do, but the session sheet's Re-check and
   Pins lists and the wrap-up's lists still run edge to edge. Inset them together (both lists in one sheet), not one.
   BORP's survey review (`ReviewPinRow`, `admin/survey/[id]`) is edge to edge too.
14. Review tab console warning (2026-11-24) — web warns of a button inside a button on the Review tab: worth a look
   with BORP's side. (The spots list's type, the rest of this item, was done 2026-11-25.)
15. Grade and surface, follow-ups (2026-11-25) — the steep stretches are drawn on the chart and the obstacle's mile
   is in words ("Steps at mile 1.1"), but the obstacle isn't on the chart: a small mark at its mile under the bars
   would say *where* it is the way the bars say where it's steep (needs the obstacle's mile as data, not a string).
   "None found" now reads right under "Obstacles" but is 17 semibold, as loud as a real obstacle; a quieter
   regular line for an empty answer is worth trying if the designer finds it loud. The "Mar 2023 survey" in the
   subtitle repeats the trail page's status line one tap back; kept, since how old the grade data is matters here.
16. BORP's preview of a trail page (`admin/survey/[id]/preview.tsx`, 2026-11-25) — it renders the shared `TrailPage`, so
   it picks up the spots list's new type and the invite's spacing, but it hasn't been shot since the trail-page passes.
   Shoot it (Bonnie › Review › a submitted survey › Preview) and check the glass "Preview" label and the Photos section.
17. Sent survey pin rows vs the trail page's spots (2026-11-25) — the trail page's spot rows are now 17 semibold names
   over a 15 detail; a sent survey's `PinRow` (`summary.tsx`) is 15 semibold with the mile inline. Both mirror a map
   with the same bubbles; check whether they should be one row style.

## Done

- The designer's session and trays round (2026-12-03, main session): swipe a pin row to delete (no reordering), no grabber on the session sheet (it doesn't drag), pins no longer drawn over the sheet, the wrap-up shows everything (all pins + trailhead answers), Trails near… framed like Add a trail, black "Add … as a new trail" pill, no "New ·" before "Not surveyed".
- Dropping a pin: Measure and PinView (2026-11-24). Kind tiles and Evidence queued for a second look.
- Dropping a pin, second look: What's here? tiles, stepper, Show what you saw (2026-11-24).
- Survey session: the banners over the map (toast, Pin it, tip, End of the trail) (2026-11-24).
- Survey session, second look: recording a voice pin, pin rows, paused state (2026-11-24).
- At the trailhead: capture glyphs, recording, Re-check line, spacing (2026-11-24). The session's edit sheet
  shares the component and was checked too.
- Get ready and the primer: navy marks, Bring checklist, type, primer art and guideline box (2026-11-24).
- Wrap-up and sent: the note + voice field, the Sent check, step type and dates, pin row detail size
  (2026-11-24). The sent body's map and row styles queued for a second look.
- Trail page: section rhythm, type system, the "Map" caption and the first-survey line (2026-11-24). Grade
  and surface and two small follow-ups queued.
- Trails list and cards: the location nudge (2026-11-24). Cards, pull-downs, docked chip and no-results checked
  and left as they are; two small follow-ups and the location picker queued.
- How you go on trails: the list's navy pencils and Add row, the edit page's glyphs, label styles and outlined
  name box (2026-11-24). Personal info, Settings and the profile's rhythm still queued.
- Personal info and the profile's rhythm: filled fields, the email as plain text, ~40 between profile sections,
  inset dividers (2026-11-24). Settings still queued.
- Settings and How you go's dividers: words-only rows, empty rows hidden, no Email row, 24 between groups,
  hairlines under the words (2026-11-24).
- BORP's side: the Review tab's rhythm, inset hairlines on every admin list, words-only manage rows, grey
  initials (2026-11-24). A volunteer's page, the survey review and merge queued for a second look.
- Voice note row: a grey capsule instead of an outlined box, the whole capsule plays, 48pt delete (2026-11-24).
- Pin flow, small follow-ups: the chosen What's here? tile, the recording voice tile, the note field (2026-11-24).
- Re-check rows across the survey: the grey last-survey disc leads them on Get ready, in the session and on the
  wrap-up, whose map now shows the open spots (2026-11-24). The old queue item 1 (pins close together on the
  session map) moved to Proposals: it's map behaviour.
- A sent survey, second look: the trailhead answers join the pin rows' list, hairlines under the words, the map
  takes the route's shape, ~40 between sections (2026-11-24). The session sheet's and wrap-up's dividers queued.
- Trail page, small follow-ups (2026-11-25): the unset invite no longer pushes the readings down, the spots list
  doesn't sit filled grey at rest, its rows use the page's 17 / 15 type and its hairlines stop at the gutter (was
  queue items 1 and 14). BORP's preview queued (16).
- Choose a location: the picker's actions black, not navy; its title and rows on the shared type (2026-11-25).
- Trails list, no results: one grey line and grey pills like every empty state (2026-11-25).
- Grade and surface: Surface and Obstacles as captioned sections like Grade, no row glyphs, the trail page's
  type and rhythm, the chart's 11/12 text to 13 (2026-11-25). Follow-ups queued.
- Location access alert (`location-access.tsx`, 2026-11-25): looked at, left as is. It's the prototype's stand-in
  for the iOS system alert, so it copies iOS (blue words, `ios` tokens) rather than BORP's rules.
- Trails list cards, pressed (2026-11-25): the photo darkens a step instead of the whole card fading (was item 3).
- Settings, small follow-ups (2026-11-25): no one-row groups; saved trails by size under the switch that saves them
  (was item 4). The Prototype row's detail and the version line stay: they're for testers.

- Decided by the designer (2026-12-03), built in the main session: black switches; the voice tile keeps its
  grey and grows a red capsule while recording; close pins just overlap (no clustering); "Show all pins" on the
  session map; the obstacle verdict, primer cards, "Over 5%", Sent's single check and "Usually within a week".
  The two passes that hung (Choose a location, Trails no-results) were shot and checked: both look right.

- A volunteer's page (2026-11-25): photo over the name, the email said once, the phone/email as the row itself,
  Assign a trail lined up with the trails, ~40 between sections. Rest of item 5 still queued.

## Proposals for the designer

- **Undo as a grey pill, not a navy word** (session toast). DESIGN §7 lists navy text as the tertiary button,
  and iOS toasts often use a bare word. I used the grey `PillButton compact` so the toast matches "Pin it"
  beside it (pill = action in a banner) and stays out of navy. If you'd rather have the lighter bare word, it
  should be navy semibold text (§4), never white underlined.

- **Trailhead "Re-check" word** (`trailhead-check.tsx`). Every check gets answered anyway and the last survey's
  answer is already shaded, so "Re-check" mostly says "the last survey found a problem here". It also stays in
  the session's edit sheet after you've answered (the session's re-check list turns the same item into a navy
  check; this doesn't). Options: hide it once answered, or drop it here and let the session's list carry it.
  It's the one navy left on the step, so I kept it and only moved it.
- **Chip order on Restroom** (`src/data/survey.ts`): "Accessible · Not accessible · None" fills a row and
  leaves "Not sure" alone on the next. DESIGN §7 asks for rows that end about the same distance from the edge;
  data copy, so left for you.

- **"Not surveyed" and "No access data yet"** on a never-surveyed trail page sit 70pt apart and say the same
  thing (I already moved "Your survey will be the first" to VoiceOver). DESIGN §1 names "No access data yet" as
  a line first-timers need, so I kept both. If one goes, I'd keep the eyebrow (it matches every other trail)
  and let the map follow the title block directly.
- **Trailhead values at 17 semibold** (trail page): matched to the pin rows right above them so the page has
  one name style. "Accessible" / "None" in semibold is a little loud for three equal facts; if you'd rather
  have them quieter, 17 regular (like Get ready's rows) is the other in-system choice.

- **Outlined `Field` everywhere after sign-up** (`src/components/ui.tsx`). The outlined field is the auth screens'
  Figma style, but the same box shows up in Add a trail and BORP's trail edit, where every other control is a
  grey fill. `variant="filled"` is now on How you go (pass 10) and Personal info (pass 11). If you like it there,
  making `filled` the default outside the auth screens would make every form after sign-up match; it changes
  Figma-measured screens' siblings, so it's your call.

- **Glyphs on settings rows** (`settings.tsx`). I took all twenty off (DESIGN §1: an icon on every row of a
  worded list is noise; Apple's settings pages and Apple Maps' are words only). Airbnb's account settings do
  keep a line icon per row, and you've pointed at Airbnb before. If you miss them, put them back with one meaning
  each: no two arrows (Location access and Waiting to send), nothing borrowed from elsewhere (the surveys
  clipboard on Privacy policy, the help ? on Contact BORP, the person twice). It's the `icon=` props only.

## Passes

### 2026-11-24 · Dropping a pin: Measure and PinView

**What was wrong.** Measure said everything twice: "How wide is it?" over "Narrow spot · Pin 1 · 0.01 mi in"
(the kind and place were on the step before and on the map), a "Width" caption under the question, a navy
"(?) How to measure" link at the bottom, and a guideline row with "Meets it" / "2 in or higher" pushed to the
far right, so the line read as two statements that seemed to argue. PinView repeated "Pin 1 · Narrow spot",
set "36 in" with the unit as big as the number, and had the same split guideline row with a navy "Meets it".

**What changed** (`src/components/survey/pin-sheet.tsx`):
- `Step` takes `help`: a ? beside the title (tertiary, navy when open, like the trailhead check) opens the
  how-to under it. Takes `titleLabel` so VoiceOver still hears the kind and place.
- Measure: no subtitle; no caption repeating the title ("Width", the "Obstacle"/"Surface" chip captions);
  "Height" stays only under the obstacle chips. The bottom "How to measure" link is gone.
- New `GuidelineLine` (shared by Measure and PinView) replaces `Verdict`: one line that is the guideline, gains
  the navy check when the reading meets it, and becomes the navy words ("Narrower than 36 in", "Steeper than
  5%") when it doesn't. Surface with no `fails` copy says "Not firm and stable" instead of "Check this".
- PinView: titled by what it is ("Narrow spot"; "Rock" / "Bench" when the choice is more specific),
  `Pin 1 · 0.01 mi in` under it like What's here?, the reading 32 semibold with a 17 tertiary unit, then the
  same line. Unmeasured readings are greyed like the empty slope.
- DESIGN.md §7: new "Measuring a pin" rule.

**Files:** `src/components/survey/pin-sheet.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/`):
before/`measure.png`, `obstacle-set.png`, `view.png`, `view-fail.png` → after/`measure.png`, `measure-set.png`,
`measure-help.png`, `obstacle-set.png`, `slope-read.png`, `view.png`, `view-fail.png`, `view-slope.png`.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Dropping a pin, second look: What's here? tiles, stepper, Show what you saw

**What was wrong.** What's here? tiles had the glyph top-left and the name pinned to the bottom, so one- and
two-line names ("Tilted path" next to "Steep stretch") started at different heights and the row looked ragged;
three steps later, Show what you saw used a different tile (glyph over name, centred), so the flow had two
tile styles. The stepper's number was pushed to the right of its wide grey box with the unit squeezed against
the edge (and the unit was 18 secondary, not the small grey unit every other reading uses). Show what you saw
repeated the previous step under its title ("Narrow spot: 36 in · optional").

**What changed** (`src/components/survey/pin-sheet.tsx`):
- What's here? tiles now match the capture tiles: 26pt glyph over a centred name, 96 high. Names sit in a
  two-line slot, so every glyph in a row lines up and one-line names centre in the same space ("Narrow spot"
  now fits on one line).
- Stepper: the field is as wide as its number (an invisible copy sizes it), so `36 in` sits centred in the box;
  unit 17 medium tertiary like PinView's reading, greyed with the placeholder before there's a reading.
- Show what you saw: no subtitle. VoiceOver hears "Show what you saw, optional. Narrow spot: 36 in" and Save's
  hint says photos, voice and notes are optional.
- DESIGN.md §7: stepper centring and "One tile in the pin flow".

**Files:** `src/components/survey/pin-sheet.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-2/`): before/`kind.png`, `measure.png`, `evidence.png` → after/`kind.png`, `measure.png`,
`measure-1digit.png`, `measure-set.png`, `obstacle-set.png`, `evidence.png`.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Survey session: banners over the map

**What was wrong.** Four banners can sit under the session's top bar, and they were three different things.
The "Pin 1 saved" toast was a dark frost band that took the map's green and read muddy, with a navy glyph in a
white disc and an **underlined** white "Undo" (DESIGN §4: no underlines; §3: navy rare). The tip and "End of the
trail" banners led with a navy pin / flag that only repeated their words (and the tip's pin didn't even render on
web: an empty gap before the text). Only the "Pin it" banner was right: white frost, the spot's grey glyph,
title + line, one black pill.

**What changed:**
- One banner family (`session.tsx`): white frost, 60 high, 16 side padding, the same 36pt glyph slot so titles
  start at the same x, 15 semibold title + optional 15 secondary line, at most one pill.
- The saved / updated / voice-pin toast leads with the pin as the pin list draws it (`PinBubble`, dashed mic for
  a voice pin), so it points at what just landed on the map. Undo / Add details are a grey 36pt pill with a black
  label. "Pin 3 deleted" has no glyph (the pin's gone).
- The tip and "End of the trail" lost their navy glyphs: the words say it.
- `PillButton` gains `compact` (36pt, 10 hit slop so the target stays ≥ 48).
- DESIGN.md §7: "Banners over the map are one family".

**Files:** `src/app/survey/[id]/session.tsx`, `src/components/ui.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-3/`):
before/`session.png` (tip), `saved.png` (toast), `n36.png` (Pin it) → after/`session.png`, `saved.png`, `near.png`;
close-ups `toast-crop.png` → `a-toast.png`, `b-near.png` → `a-near.png`. Not shot: the deleted toast (Delete
confirms with a native alert) and End of the trail (6 minutes in); both use the same banner code.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Survey session, second look: recording a voice pin, pin rows, paused

**What was wrong.** Tapping the mic said "recording" three times: the mic turned red with a stop square, a pink
tinted panel appeared above the buttons ("● Recording voice pin · 0:03", red text, the one tinted panel left in
the session: DESIGN §5 "no tinted panels"), and the first-timer tip "Tap the mic to pin by voice" stayed up while
you were already doing it. The panel also made the sheet ~56pt taller mid-note, so the map (which sits above the
sheet) jumped. In the pin list a voice pin read "Needs details · 1 voice": the dashed mic badge already says
it's voice. Paused (Resume grey + Finish black, `Paused · 0:47 ▶`) was already right: left as is.

**What changed:**
- The mic is the status (`session.tsx`): recording, the 56pt circle widens into a red capsule with the white
  stop square and the note's live time (`■ 0:04`, 17 semibold tabular, min 112 wide so the digits don't nudge it);
  Drop pin gives up the room, both on the `spring.glide` layout transition (none with Reduce Motion). The pink
  panel and its styles are gone; VoiceOver already hears "Stop recording, 0:04" from the button.
- The first-survey tip steps aside while a voice note records (it comes back if you stop a too-short tap).
- `PinRow` (`summary.tsx`) drops "· 1 voice" on a voice pin (kept on a pin with a kind and a note attached), so
  the row reads "Voice pin · 0.1 mi / Needs details". Shared, so the wrap-up's Voice pins list reads the same.
- DESIGN.md §7 Voice notes: the button is the status, no second recording band.

**Files:** `src/app/survey/[id]/session.tsx`, `src/components/survey/summary.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-4/`):
before/`rec.png`, `recx.png` (recording, with pins), `pausedx.png`, `pinsx.png` → after/`rec.png`, `recx.png`,
`pausedx.png`, `wrap.png`. Shot with a fake microphone: a copy of `shoot.mjs` launched with
`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream` and the mic permission granted
(`scratchpad/tools/shoot-mic.mjs`), so headless Chromium can record.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · At the trailhead

**What was wrong.** Each of the four checks ended in a navy camera and a navy mic: eight navy glyphs, more
accent than any other screen, on actions that need you no more than the chips do (DESIGN §3: inline actions are
black). Recording replaced the check's name with a red dot + `0:03`, so mid-note you lost which question you
were talking about, and the mic became a red 44pt circle beside a bare camera glyph; the session already uses
"the button is the status" (red capsule, `■ 0:04`). The navy "Re-check" sat in the name's column, so the sign's
icon and buttons centred on two lines and floated between the eyebrow and the name. The 44pt capture buttons set
the head's height: 27pt from name to chips, and 67pt from the subtitle to the first check (32 on other steps).

**What changed:**
- Camera and mic are black glyphs (`trailhead-check.tsx`). The one navy left on the step is "Re-check".
- Recording: the name and ? stay; the mic widens into a red capsule with the white stop square and live time
  (15 semibold tabular, min 88 wide), sliding the camera over on `spring.glide` (a jump with Reduce Motion).
  The pulsing red dot + red time in the name's place is gone.
- "Re-check" is its own line above the head, indented to the name, 4 above it: icon, name and buttons share
  one line on every check.
- The buttons keep their 44pt targets but no longer add height (−11 vertical margin): chips sit 16 under the
  name. The first check has no top padding, so the step's 32 gap spaces it from the subtitle; the session's edit
  sheet gets the same 32 (`trailhead-edit.tsx`). The help line sits 16 under the name, clear of the capsule.
  All four checks now nearly fit on one screen (Drinking water's name shows above the button).
- DESIGN.md §3 (trailhead camera and mic are black) and §7 Voice notes (the trailhead mic's capsule).

**Files:** `src/components/survey/trailhead-check.tsx`, `src/app/survey/[id]/trailhead.tsx` (header comment
still said voice notes were "hold"), `src/app/survey/[id]/trailhead-edit.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-5/`):
before/`th.png`, `help.png`, `rec.png`, `note.png`, `done.png`, `edit.png` → after/ the same names. Recording
shot with `scratchpad/tools/shoot-mic.mjs` (fake microphone). Not shot: a photo thumbnail (needs a camera).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Get ready and the primer

**What was wrong.** Get ready had more navy than anything on it deserved: the download ring, the "Map
downloaded" disc and every Bring tick were navy (DESIGN §3: navy rare, marks and progress default to black).
Bring led each item with a grey glyph (tape, battery, speech bubble) that only repeated its words, with the tick
circle far right, and pressed rows faded the text (§5: pressed rows fill full bleed). The rows used 16 and 14pt,
outside the type system, so the screen had six styles (28 / 17 semibold / 16 / 14 / 13 / 15). The measure and
re-check glyphs were 20pt grey, not the black content icons the trail page uses. The primer opened each card
with a navy glyph in a pale lilac circle (the "icons in pastel circles" item on DESIGN's never-again list), and
the guidelines card was an outlined box of label/value rows, another item on that list.

**What changed:**
- Get ready (`src/app/survey/[id]/index.tsx`): download ring, done disc and ticks are black (ring track is the
  hairline grey). Bring is a Reminders checklist: the circle leads, no per-item glyph, built on `ListRow` so a
  press fills full bleed with an inset divider. Row titles 17 regular (list items, not names), details 15
  secondary (`type.rowDetail`), "Offline map" in the same 17 so the screen has four styles. Measure and re-check
  glyphs are 24pt black at 1.5 stroke, like the trail page's trailhead icons, in a 24pt column that lines up
  with Bring's circles.
- Primer (`primer.tsx`): the first card shows three pins as they sit on the map (narrow spot, steep stretch,
  obstacle: the three examples the card names, `PinBubble`), the third shows the session's grey mic button. The
  guidelines card has no art and its box is gone: plain hairline rows, black glyph, name, guideline under it
  (VoiceOver reads "Width, 36 in or wider"). Body 17 regular (was 16).
- `src/theme.ts`: removed `navyFaint` (only the old ring used it).
- DESIGN.md: §2 "Explainers show the real thing", §3 Get ready's marks are black, §7 Checklists lead with the circle.

**Files:** `src/app/survey/[id]/index.tsx`, `src/app/survey/[id]/primer.tsx`, `src/theme.ts`, `DESIGN.md`,
`.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-6/`):
before/`ready.png`, `ready-scroll.png`, `first.png`, `first-scroll.png`, `dldone.png`, `primer1.png`,
`primer2.png`, `primer3.png` → after/ the same names plus `packed.png` (two items ticked) and `dl.png`
(downloading, black ring). The before `dl.png` caught the finished state, not the ring.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Wrap-up and sent

**What was wrong.** The wrap-up's "Anything else?" was two big grey boxes stacked: a 96-tall note field, then a
full-width 52pt "Record a voice note" pill under it (and an outlined voice-note row between them once you'd
recorded one: three boxes). Recording turned the pill into a pink `recordingTint` panel with a red dot, red time
*and* a red stop disc: "recording" said three times, the pattern the session and trailhead already dropped.
On Sent, the thanks wore a navy check disc right above the black step dots, the waiting wheel was navy, the step
titles were 16 semibold (outside the four styles), the first step said "Nov 24, 2026" for something sent a second
ago, and pin rows (shared with the session sheet) used a 14 detail line, the one 14 left on these screens.

**What changed:**
- One note field (`review.tsx`): the text and, in its bottom corner, a 48pt black mic (pressed fill, like
  dictation in Messages). Recording, the mic widens into the red capsule with the stop square and live time
  (`■ 0:04`, 15 semibold tabular, min 96), sliding the text over on `spring.glide` (none with Reduce Motion), as
  in the session and at the trailhead. The full-width pill, the pink panel, the red dot and red time are gone.
  Web previews drop the browser focus ring, as the other note fields do.
- Sent (`sent.tsx`): the check disc and the waiting wheel are black, like the step dots under them.
- Steps (`summary.tsx`, shared with Profile › a survey): titles 17 semibold; dates relative via `formatWhen`
  ("Today", "Oct 19"), as in the profile's survey list. `formatDay` was only used here and is gone.
- `PinRow` detail line 15 (was 14): the session's pin list, the wrap-up's voice pins and a sent survey's pins.
- DESIGN.md: §3 (the Sent check is black), §7 Voice notes (a typed-or-said note is one field with the mic in
  its corner), §7 After Send (black check, relative step dates).

**Files:** `src/app/survey/[id]/review.tsx`, `src/app/survey/[id]/sent.tsx`, `src/components/survey/summary.tsx`,
`DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-7/`):
before/`wrap.png`, `wrap-scroll.png`, `wrap-answered.png`, `rec.png`, `recorded.png`, `sent.png`, `sent-scroll.png`
→ after/`wrap.png`, `wrap-scroll.png`, `rec.png`, `recorded.png` (unfocused), `focused.png`, `sent.png`,
`sent-scroll.png`, `session-pins.png`. Recording shot with `scratchpad/tools/shoot-mic.mjs` (fake microphone).
On web, a focused field still shows a thin light seam between the text and the mic (Chrome's focus ring on the
text input, see `focused.png`); native has no focus ring. Not shot: Sent while waiting for signal (needs offline).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Trail page: rhythm, type and two lines that said it twice

**What was wrong.** Every section sat 56pt from the next, and each caption sat a different distance from its
content (32 under "Within limits…", 16 over the map, 24 over the trailhead), so the readings floated away from
the caption that answers them and the map started below the fold on first open. The page used text sizes
outside the four styles: a 16 unit on the readings (a saved pin uses 17), 16 medium trailhead values, a 16 More
row, 12 credits and a 20 "No access data yet". A never-surveyed trail said "not surveyed" three times
("Not surveyed", "No access data yet", "Your survey will be the first.") right above Start survey, and its
map had a "Map" caption over a map.

**What changed** (`src/components/trails/trail-page.tsx`):
- One rhythm: 40 between sections, 16 from every caption to its content; number and word 4 apart; the
  trailhead glyph closer to its name. The More row and credits keep their spacing relative to it. The map
  and both spots now show on first open (Jewel Lake), and the readings sit under their caption as one group.
- One type system: reading units 17 medium tertiary (as PinView), trailhead values `type.rowTitle` (17
  semibold, as the pin rows above), details 13, More row 17, credits 13, "No access data yet" 17 semibold.
- No "Map" caption when nothing's flagged: the map stands on its own. "Your survey will be the first." moved
  to the block's `accessibilityLabel` (with the adder's note).
- Header comment records the rhythm and type. BORP's preview's Photos caption gets the same 16 gap
  (`src/app/admin/survey/[id]/preview.tsx`).
- DESIGN.md §6: "One rhythm, one type system".

**Files:** `src/components/trails/trail-page.tsx`, `src/app/admin/survey/[id]/preview.tsx`, `DESIGN.md`,
`.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-8/`):
before/`trail.png` (how you go unset), `set.png` (manual wheelchair set), `trail-s1.png`, `trail-s2.png`,
`trail-never.png` (Bay View, never surveyed), `trail-current.png`, `trail-current-s.png` (Nimitz Way) →
after/ the same names (no `trail-current.png`). Not shot: BORP's preview.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Trails list: the location nudge

**What was wrong.** Until you share a location, the first thing under the pull-down row was a 128pt lilac panel
(`colors.tint` #f7f8ff: the blue-cast grey the designer asked to keep out, and a tinted box, which DESIGN §5 rules
out) with a navy location glyph, a 16 semibold title ("See trails near you" / "Location is off"), a 14 secondary line
"Distances are from Berkeley." and a navy filled "Use my location" / "Turn on location" button. Three problems at
once: the line repeated `◎ Berkeley ⌄` sitting right above it, navy marked a nudge the list works fine without
(§3: navy rare), and 16 / 14 are outside the type system. It pushed the first card's photo down to y≈272 of 874.
The cards, the pull-downs, the docked chip and the no-results state were checked and read right: left alone.

**What changed:**
- `LocationReminder` (`src/components/trails/recommendation.tsx`) is now one row on the page: a grey `PillButton`
  with the black locate glyph (crossed out once location's been refused) and "Use my location" / "Turn on
  location" / "Finding you…", and a tertiary × whose glyph lines up with the cards' right edge (48pt target).
  No panel, no title, no body line; the title and "distances are from Berkeley" go to the pill's
  `accessibilityLabel`. Same actions, same dismiss collapse. The first card now starts ~80pt higher (y≈192).
- `src/theme.ts`: removed `colors.tint` (only the panel used it).
- DESIGN.md §7: "The location nudge is one grey pill, not a panel."

**Files:** `src/components/trails/recommendation.tsx`, `src/theme.ts`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-9/`):
before/`nav0.png` (See trails near you, under the location alert), `list.png` (Location is off), `list-s1.png`,
`list-s2.png`, `list-s3.png` → after/`nav0.png`, `list.png`, `list-s1.png` (docked), `dismissed.png`, `turnon.png`
(tapped: location on, nudge gone, list re-sorted), `menu.png` (sort pull-down over the pill), `empty.png` (no results).
No before of the dismissed state (shot by mistake after the change and deleted).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · How you go on trails: the list and the edit page

**What was wrong.** The list put navy on every row: a navy pencil per aid, a navy "+ Add another" and the navy
check, so the one thing that means "this one" (the check) didn't stand out, and the profile's own "+ Add yours"
row for the same action is black. With nothing added, "Add how you go" sat 70pt in, behind an empty check
column. The edit page had two label styles: each question was a grey glyph + grey 15 line ("|↔| How wide is
your wheelchair?", "⊿ Steepest slope…", "▱ Most sideways tilt…"), while the name below was a black 14 medium
auth label over an outlined white box, the only outlined thing on a page of grey chips, tiles and steppers.
The glyphs repeated the words (the slope tiles already draw the slope, and these icons appear nowhere on the
trail page the limits compare with).

**What changed:**
- List (`src/app/account/how-you-go/index.tsx`): pencil and Add row black; Add reads 17 semibold with a 24pt
  plus, the same as the profile's "Add yours". The check column only shows when there are rows to line up
  with, so the empty list's Add starts at the gutter. The navy check is the list's one accent.
- Edit page (`src/app/account/how-you-go/[id].tsx`): question heads are the grey 15 line alone (the width
  question keeps its ?); slope and tilt heads are headers for VoiceOver. Name and Other's "What do you use?"
  use the same line over a grey filled field (`NameQuestion`), with the question as its accessibility label.
- `Field` (`src/components/ui.tsx`) gains `variant="filled"`: no outline, `colors.fill`. Default stays the
  auth screens' outlined field, so no other screen changes.
- DESIGN.md: §6 How you go (edit page questions, the list's one accent) and §7 `Field`.

**Files:** `src/app/account/how-you-go/index.tsx`, `src/app/account/how-you-go/[id].tsx`, `src/components/ui.tsx`,
`DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-10/`):
before/`hyg.png` (nothing added), `hyg-set.png`, `hyg-two.png`, `hyg-edit.png`, `aid-chosen.png`, `aid-edit.png`,
`aid-edit-s.png` (name + Remove) → after/ the same names plus `other.png` (Other's "What do you use?"). Also in
before/: the rest of the area for the next pass (`profile*.png`, `settings*.png`, `edit.png`, `surveys.png`,
`saved.png`, `join.png`).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Personal info and the profile's rhythm

**What was wrong.** Personal info was the auth screens' form dropped into the profile: black 14 medium labels over
outlined white boxes (the How you go edit page one tap away uses grey 15 lines over grey filled fields), and the
email was a third box, greyed out, with a 13 helper line under it ("To change your email, contact BORP."): a box that
looks like a field you can't type in, plus a line explaining that. On the profile, sections sat 36 apart, but with the
rows' 14 padding and the 44pt section titles' slack that read as ~65pt of white (Surveys → Saved ~85), and the
dividers between survey rows ran edge to edge while the trail page's list starts them under the text.

**What changed:**
- `Field` (`src/components/ui.tsx`): `variant="filled"` brings its own label, the grey 15 line. How you go's
  `NameQuestion` (`account/how-you-go/[id].tsx`) now uses it instead of drawing its own (no visual change).
- Personal info (`src/app/account/edit.tsx`): Name and Phone are filled fields under grey 15 labels, 12 apart, 24
  between questions. Email is the same grey line over the address as plain 15 black text, no box; "To change your
  email, contact BORP" is its `accessibilityHint`. The empty-name error still shows (red rim, red line).
- Profile (`src/app/(tabs)/account.tsx`): sections 16 apart (+14 under the name block), about 40 of white between a
  section's last line and the next title, as on the trail page. Trails for you and survey rows divide with a
  hairline that starts under the text (`ListRow` gains `dividerIndent`; `TEXT_INDENT` in `survey-rows.tsx`), so the
  Surveys page matches too.
- DESIGN.md: §6 profile rhythm and inset dividers, §7 `Field` (filled label; a read-only value is plain text).

**Files:** `src/components/ui.tsx`, `src/components/list.tsx`, `src/components/account/survey-rows.tsx`,
`src/app/(tabs)/account.tsx`, `src/app/account/edit.tsx`, `src/app/account/how-you-go/[id].tsx`, `DESIGN.md`,
`.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-11/`):
before/`edit.png`, `profile.png`, `profile-s1.png`, `settings.png`, `settings-s.png` (for the next pass) →
after/`edit.png`, `edit-error.png` (name cleared), `profile.png`, `profile-s1.png`, `surveys.png`, `hyg-other.png`,
`hyg-name.png` (How you go's name fields, unchanged). `edit-error.png` was shot with a copy of the shoot script that
adds a `key:` step (`scratchpad/tools/shoot-key.mjs`) to select and delete the name.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Settings and How you go's dividers

**What was wrong.** Every one of Settings' twenty rows led with a 22pt glyph, and none said more than its words:
Location access (`locate`) and Waiting to send (`send`) wore nearly the same arrow, Privacy policy borrowed the
surveys clipboard, Contact BORP the help ?, Personal info and Switch to Bonnie the same person. The Email row
repeated what Personal info shows one tap away, as a value with no action. "Waiting to send · Nothing" and (with no
downloads) "Offline trails · None" were zero noise (DESIGN §1). Groups sat 36 apart, so with the rows' 14 padding
there was ~55pt of white between a group's last row and the next caption, against ~40 on the profile and trail
page; the page ran three screens. How you go's list still divided rows edge to edge while the profile's start
under the text.

**What changed:**
- Settings (`src/app/account/settings.tsx`): no row glyphs; Email row gone (Personal info's hint now says "Your
  name, email and phone"); Offline trails shows only when something's saved, Waiting to send only when something's
  waiting, and "On this phone" disappears with both. Groups 24 apart. Header comment rewritten.
- `Group` / `Row` / `SwitchRow` (`src/components/account/parts.tsx`): each row draws its own hairline (`ListRow`
  `divider="inset"`), starting under the words past a glyph; `Group` hands it out and returns nothing when every row
  is hidden. `SubScreen` takes `gap`. BORP's trail and volunteer pages (the other `Group` users) now inset their
  hairlines past their glyphs too.
- How you go (`src/app/account/how-you-go/index.tsx`): hairlines start under the names, past the check and icon.
- DESIGN.md §6 Sub-screens: settings rows are words only, empty rows go, 24 between groups.

**Files:** `src/app/account/settings.tsx`, `src/components/account/parts.tsx`, `src/app/account/how-you-go/index.tsx`,
`DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-12/`):
before/`settings.png`, `settings-s1.png`, `settings-s2.png`, `hyg.png` (empty) → after/`settings.png`,
`settings-s1.png`, `settings-s2.png`, `hyg0.png`, `hyg-two.png` (two aids, inset hairlines; the full-width before is
pass-10's after/`hyg-two.png`), `admin-trail.png` (BORP's trail page, Group hairlines past the glyphs). Not shot:
Waiting to send with a survey waiting (needs offline).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · BORP's side: the Review tab and its lists

**What was wrong.** Every person without a photo (everyone on BORP's side but Jesslyn) was a 56pt navy disc with
white initials: on Volunteers a column of three navy discs, on the Review tab one beside Approve, the loudest
thing on either page and not something that needed BORP (DESIGN §3: keep navy rare). The Review tab still had the
profile's old spacing (36 between sections, ~65pt of white between a section's last row and the next title) and
hairlines running edge to edge through the thumbnails, while the profile and trail page now start them under the
text. "Surveys" carried a grey "2" with both rows right under it. Trails / Volunteers / Admin access led with a
route, people and lock glyph in 17 semibold, so they read as three more names rather than navigation, and Settings
had just gone words-only for the same reason.

**What changed:**
- `ProfileAvatar` (`src/components/account/parts.tsx`): initials are `secondary` on the `fill` grey, a placeholder
  rather than an accent. Shows on the Review tab, Volunteers, a volunteer's page, Admin access, merge, and
  Personal info for someone who removes their photo.
- `AdminRow` / `TrailAdminRow` (`src/components/admin/parts.tsx`): hairlines start under the name, past the 56
  picture (`TEXT_INDENT`); `AdminRow` takes `dividerIndent` for a smaller picture (Admin access passes 44 + 14).
  Every list on BORP's side picks it up (Review, Trails, Volunteers, a volunteer's page, assign, BORP's trail page).
- Review tab (`src/app/(tabs)/review.tsx`): 16 between sections (~40 of white, like the profile), the title 8
  further from the first section; no count beside "Surveys"; the three manage rows are Settings' `Group` + `Row`
  (17 regular, no glyph, hairlines from the gutter). Header comment updated.
- DESIGN.md §6 BORP's side: manage rows, no counts, the profile's rhythm, the grey initials.

**Files:** `src/components/account/parts.tsx`, `src/components/admin/parts.tsx`, `src/app/(tabs)/review.tsx`,
`src/app/admin/access.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-13/`):
before/`review.png`, `review-s1.png`, `trails.png`, `volunteers.png`, `access.png` → after/ the same, plus
`volunteer.png` (Maya's page, grey initials at 72; queued for its own pass).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Voice note row

**What was wrong.** A recorded voice note (`VoiceNoteRow`) was the one outlined box left in the survey: a hairline
border at 12 radius, sitting under grey chips at the trailhead, under three grey tiles and over a grey note field in
Show what you saw, over the grey Edit pill on a saved pin, and under the grey "Anything else?" field in the wrap-up.
Outline next to fill read as two materials on one step (DESIGN §5: no outlined tiles). Its play disc was 30pt with a
6pt slop (42 to tap, under 48, with gloves) and × was a bare 16pt glyph with 10pt slop.

**What changed:**
- `VoiceNoteRow` (`src/components/survey/media.tsx`): a 48-high grey `fill` capsule, like an audio message in
  Messages, no border. Black play disc 36 (was 30) 6 in from the round end; the unplayed track is `hairline` so it
  shows on the grey. Everything but the × is one play/pause button (label now includes the length); × is its own
  44×48 button at the end. Both press to `pressed`. Play and delete stay siblings, not nested: a button inside a
  button is invalid on web and hides the inner one from VoiceOver. Same on all six screens.
- DESIGN.md §7 Voice notes: a recorded note is a grey capsule, anywhere but × plays.

**Files:** `src/components/survey/media.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/5de1410b-676a-40d8-8c2d-8d560fd2406d/scratchpad/shots/pass-14/`):
before/`th-voice.png`, `th-playing.png` (trailhead, Parking note), `evidence-voice.png` (Show what you saw),
`view.png` (saved pin), `wrap-voice.png` (wrap-up), `sent.png` (Sent, "Your note") → after/ the same names
(`th-playing.png` taken mid-play by tapping the track). Recorded with the fake mic (`tools/shoot-mic.mjs`).
Not shot: BORP's pin page (no seeded survey has a voice note; same component, no remove).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass. Tapping × deletes without playing (checked on the trailhead).

### 2026-11-24 · Pin flow, small follow-ups: chosen tile, recording tile, note field

**What was wrong.** Going Back from Measure, the chosen What's here? tile wore a navy outline on white (colour: the one
navy on the step, where every chosen chip in the app is black; craft: the white tile looked emptier than the grey ones
around it, more "focused field" than "picked"). On Show what you saw, recording turned the voice tile pink
(`recordingTint`, the last pink panel left) with a red disc and red time: "recording" said by three marks, the pattern
the session, trailhead and wrap-up already dropped for a red control with a white stop square. The note field under the
three tiles was an 84-tall empty grey box (density: it read as a fourth tile and pushed the pin up the map), and on web
it showed the browser's blue focus ring.

**What changed** (`src/components/survey/pin-sheet.tsx`):
- Chosen kind tile: black fill, white glyph and name, like a chosen chip; `accessibilityState.selected` for VoiceOver.
  The transparent 1.5 border that only existed for the outline is gone.
- Recording: the voice tile itself turns `colors.recording` red with an 18pt white stop square over the white time,
  the tile's version of the session's red capsule. Same footprint as the mic glyph, so nothing jumps.
- Note: one line (48, the Other field's height) that grows to five lines as you write; no web focus ring. Web previews
  get `rows={1}` and size the box to its text (a browser's text area opens two lines tall and scrolls); native grows
  by itself. The sheet is 36pt shorter at rest, so more of the map shows above it.
- `src/theme.ts`: removed `colors.recordingTint` (no uses left).
- DESIGN.md §7: chosen tile is black, the note is one growing line, the voice tile turns red while it records.
- Header comment updated.

**Variants tried.** Chosen tile: black fill (kept) vs a black 1.5 outline on white (`v2/kindback.png`): the outline
looked like the black ring the designer already dropped from previous answers, and left the chosen tile the palest on
the grid. Recording: solid red tile (kept) vs the grey tile with the red disc + red time (`v2/rec.png`): calmer, but
red text on grey is the "red time" the wrap-up pass removed, and it no longer matched the session and trailhead, where
the control itself turns red.

**Files:** `src/components/survey/pin-sheet.tsx`, `src/theme.ts`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/`):
before/`kind.png`, `kindback.png` (navy outline), `evidence.png`, `rec.png` (pink tile), `recorded.png`, `note.png`
(focus ring) → after/`kind.png`, `kindback.png`, `evidence.png`, `rec.png`, `recorded.png`, `note.png` (grown to three
lines); losers in `v2/`; `v3/` has the note field before the web sizing fix (scrolled inside one line). Recorded with
the fake mic (`tools/shoot-mic.mjs`). Not shot: the pressed state of the red tile (opacity, as every tile).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · Re-check rows: one grey mark from Get ready to the wrap-up

**What was wrong** (queue item 2). The same flagged spot had three faces. On Get ready it led with a 24 black line
glyph; in the session's sheet with the grey disc it wears on the map (`SpotGlyph`); on the wrap-up with a 20 grey line
glyph, 12 from its name (the session's is 14). Craft and colour: three marks for one thing, so the disc on the map
was never taught before the walk nor recalled after. Text only: on the wrap-up, "Obstacles · was Fallen tree" asks
"Still there or gone?" without saying where it was, while the map right above it showed only your pins.

**What changed:**
- `SpotGlyph` moved from `session.tsx` to `session-map.tsx`, next to `PinBubble`, with `spotIcon()` (the glyph the
  pin re-checking it would wear). The session looks the same.
- Get ready (`index.tsx`): a spot on the trail leads with the grey disc, 24 so it lines up with Bring's circles;
  the trailhead sign keeps its black line glyph (it isn't on the map). VoiceOver hears ", a spot on the map".
- Wrap-up (`review.tsx`): "From last time" rows lead with the same disc (26, 14 to the name, the session's row);
  a trailhead item keeps an 18 grey glyph in the same slot. The map now draws the spots still open in grey, under
  your pins, so each question comes with where it was. They're not tappable and hidden from VoiceOver (the rows
  carry them); spots no pin covered only, so a re-checked one leaves the map as it does in the session.
- `RouteOverview` takes optional `spots`; Sent, Profile › a survey and BORP's review don't pass any, so they're
  unchanged (Sent shot to check).
- Header comments (Get ready, wrap-up) and DESIGN.md §7 (Last survey's spots; The wrap-up asks only what's open).

**Variants tried.** A: the disc on the rows only (`p16/a/wrap.png`): the rows pointed at grey marks the map above
didn't have, so the disc read as decoration there. B (kept): the same plus the open spots on the wrap-up map. On Get
ready, a 26 disc (`p16/a/ready-s.png`) sat 1pt past the gutter, left of Bring's circles; 24 lines up.

**Files:** `src/components/survey/session-map.tsx`, `src/app/survey/[id]/session.tsx`, `src/app/survey/[id]/index.tsx`,
`src/app/survey/[id]/review.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p16/`):
before/`ready-s.png`, `session.png`, `wrap.png` → b/ (after) the same names plus `sent.png`; a/ is variant A. Not
shot: a wrap-up where a pin covered one spot, or with a trailhead item left open (the trailhead step needs every
answer before Start, so it can't be left open from the demo); both follow the same `open` filter.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-24 · A sent survey, second look: one list, the map's frame, the rhythm

**What was wrong** (Sent and Profile › a survey, `SubmissionBody`; was queue item 1).
- Density: the "Your pins" map was always 1.1× the width tall, so a wide route (Jewel Lake) floated in ~80pt of
  empty map above it and pushed the pin list further down. Sections sat ~55–65pt of white apart (the last step's
  20 padding plus the screen's 36 gap), against ~40 on the profile this page opens from; captions sat 8 above their
  content (16 on the trail page).
- Type and alignment: one section apart, the page had two list styles. Pin rows: 35pt bubble, names 15 semibold at
  x 71. Trailhead rows: a 22pt glyph at the gutter, answers 17 regular at x 60. Two text columns, two sizes,
  and a voice note on a trailhead answer started under the glyph, not the answer.
- Hairlines ran edge to edge while the profile and trail page start them under the words.
- Hierarchy, colour, wording, so-what: fine (the steps, the navy "Narrower than 36 in" words and the captions
  all earn their place).

**What changed:**
- `RouteOverview` (`session-map.tsx`): `height` is optional; left out, the frame takes the route's (and pins')
  own shape, 0.72–1.1× the width, the trail page map's idea. Sent, Profile › a survey and BORP's survey review
  now leave it out (Jewel Lake's frame: 390 → 326pt; tall routes like Bay View keep 1.1). The wrap-up keeps its
  fixed 220.
- `SubmissionBody`: its own 24 gap, so with the rows' padding sections sit ~40 apart; captions 16 above the map
  and note, 4 above the trailhead rows (their 12 padding makes ~22). Trailhead rows use the pin rows' columns: the
  glyph (24, 1.5 stroke, like the trail page's trailhead icons) centred in the bubbles' 35pt column, the answer
  15 semibold where pin names start, 56 high; photos and voice notes hang under the answer. Hairlines start under
  the words in both lists.
- `PinRow` (`summary.tsx`): `divider="inset"`; `true` still runs across, so the session sheet and the wrap-up
  (whose other list is edge to edge) look the same as before. Exports `PIN_COLUMN` / `PIN_TEXT_X`.
- `NextSteps`: the last step ends with 14, not 20 (no rail under it).
- Header comment and DESIGN.md §6 (A survey you sent: one list, the map's shape, the rhythm).

**Variants tried.** Trailhead answers 15 semibold (kept: the pin names' style, so the two sections read as one
list, as the trail page matches its trailhead values to its spots) vs 17 regular in the same column
(`p17/c/quarry-s2.png`): aligned, but a size up from the pin names right above, so still two styles. A first cut
with the caption 16 above the trailhead rows (`p17/a/sent2-s2.png`) left ~39pt from caption to answer; 4 brings it
to ~22. A first cut also inset `PinRow`'s hairline everywhere; in the session sheet that put inset pins under
edge-to-edge Re-check rows (`p17/a/session2.png`), so it's opt-in and the sheet is queued.

**Files:** `src/components/survey/submission-body.tsx`, `src/components/survey/summary.tsx`,
`src/components/survey/session-map.tsx`, `src/app/admin/survey/[id]/index.tsx` (one line: no fixed height),
`DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p17/`):
before/`quarry.png`, `quarry-s1.png`, `quarry-s2.png` (Profile › Quarry Lakes), `pinole.png` (Bay View, changes
requested), `sent.png`, `sent2.png`, `sent2-s2.png` (Sent, Jewel Lake, two pins and a parking voice note),
`session2.png`, `wrap2.png` → after/ the same names plus `pinole-s.png`, `admin.png` (BORP's review, map framed to
the route); `a/`, `a2/`, `c/` are the variants. The flow is `p17/flow.sh <dir>` (fake mic via
`tools/shoot-mic.mjs`). Not shot: a trailhead photo (needs a camera); before of BORP's review (it had the same fixed
1.1 frame as the profile's before).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-25 · Grade and surface

**What was wrong** (`src/app/trail/[id]/access.tsx`, the trail page's one sub-page; was queue item 1).
- Wording / text only: the two rows under the chart had no caption, only a layers glyph and a rock glyph, so on a
  trail with nothing in the way the page said a bare "None found" beside a dome shape: none of what? Neither glyph
  explains itself (DESIGN §7 already dropped ⟷ and ⊿ from cards for the same reason).
- Hierarchy / craft: the chart had a "Grade" caption and the rows didn't, so one of the page's three facts was
  titled and two weren't.
- Type: rows 16 / 14, axis 12, the 5% mark 11: four sizes outside the 17 / 15 / 13 system the trail page uses one
  tap back.
- Density / alignment: the caption sat 10 over the bars (16 on the trail page); the rows sat 36 under the chart's
  axis; the hairline between the rows ran edge to edge.
- Colour, so-what: fine. Navy only on "Not passable" / "Loose after mile 1" (outside a guideline, §3); black bars
  over 5%, grey under. Every element changes a go / no-go call.

**What changed:**
- Three sections, one question each, like the trail page: Grade (the chart), Surface, Obstacles. Surface and
  Obstacles are the shared `Section` caption (13 semibold tertiary, the condition's own label) 16 over the answer:
  17 semibold value (`type.rowTitle`), 15 line under it (`type.rowDetail`; navy when it's outside a guideline). No
  glyphs, no hairline. Sections 40 apart (`SubScreen gap`). VoiceOver reads "Obstacles: Fallen tree, Across the
  path, not passable", as before.
- `GradeChart`: caption is `type.caption`, 16 over the bars; axis ticks and the 5% mark 13 (were 12 / 11), the mark
  lifted 2 so it still clears the dashes. Only used here.
- Header comments on both files say what they now do.

**Variants tried.** A (kept): captioned sections, no glyphs (`a/`). B: the glyph rows under one "Path" caption,
fixed type, hairline under the words (`b/nimitz.png`): "None found" beside a rock glyph still didn't say
"obstacles", and "Path" is a vaguer word than the two the data already has.

**Files:** `src/app/trail/[id]/access.tsx`, `src/components/trails/grade-chart.tsx`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p18/`):
before/`jewel.png` (an obstacle), `lands.png` (two navy lines, two steep stretches), `nimitz.png` (None found, under
5%), `trail.png` (the trail page's More row) → a/ (after) `jewel.png`, `lands.png`, `nimitz.png`; b/ is variant B.
Not shot: dragging the chart (the readout's code didn't change).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-25 · Trail page, small follow-ups: the invite's room and the spots list

**What was wrong** (`/trail/jewel-lake`, `/trail/lands-end`; was queue items 1 and 14).
- Density / alignment: the unset invite ("Check if this trail works for you ›") is a 44pt-tall link inside the
  16 caption gap, so it sat ~11pt further from the title block and ~11pt further from the readings than the 13pt
  "Within limits…" caption it turns into. Setting how you go made the readings and everything under them jump
  up ~28pt.
- Hierarchy / colour: the spots list's first row was filled grey at rest (it mirrored the preselected pin), which
  reads as a row stuck pressed, the one grey band on the page. The lifted pin right above already says which spot
  is selected (so-what: the fill changed nothing anyone does).
- Type: spot names 16 medium, details and miles 14, outside the page's 17 / 15 / 13 system; DESIGN §6 says the
  trailhead values are 17 semibold "like the pin rows above them", which they weren't.
- Alignment: the spots' hairlines ran to the screen edge; every other inset list stops at the gutter.
- Hierarchy of the invite itself, wording, craft: fine (left as the designer chose).

**What changed:**
- `Section` invite (`src/components/list.tsx`): `marginVertical: -11` on the invite head, so it keeps its 44pt
  target (plus the 12 hit slop) but takes a 17pt line's room. The readings now move ~3–6pt when someone sets
  how they go, not ~28. Only the trail page uses `invite`; the profile's 20pt headings keep their tall rows.
- `RouteMap` (`src/components/trails/route-map.tsx`): rows fill only while pressed (selection stays in
  `accessibilityState`, so VoiceOver still hears "selected"); names `type.rowTitle`, details `type.rowDetail`,
  miles 15 tertiary; hairlines stop at the gutter. Header comment says so.
- DESIGN.md §6: the spots list's type and "fills only while pressed"; the invite's room.

**Variants considered.** A (kept): no fill at rest, the lifted pin says which. Not built: a lighter selected fill
(a new grey between white and `fill`, against "don't use too many greys", and still reads as pressed); the
selected row's name semibold and the rest regular (text reflows on every tap, and the names should match the
trailhead's 17 semibold); a black dot under the selected row's small bubble (too small to read at 32pt).

**Files:** `src/components/list.tsx`, `src/components/trails/route-map.tsx`, `DESIGN.md`, `.claude/design-log.md`.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p19/`):
before/`unset.png`, `unset-s.png` (Jewel Lake, scrolled to the map), `set-back.png` (manual wheelchair set) →
after/`unset.png`, `unset-s.png`, `lands-s.png` (Lands End, three spots), `set-back.png` (Lands End, set);
a/`tapped.png` (Steepest stretch tapped: the pin lifts, no row fill). Not shot: BORP's preview (queued, 16).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-25 · Choose a location: black actions, shared type

Finished by the main session: the pass that made this change hung before logging it (no before shots of the
final state, no variants recorded).

**What changed** (`src/app/location.tsx`): "Use my location", "Location is off" and "Search for …" lead with
black glyphs and black titles, not navy, like every inline action (DESIGN §3); navy stays only on the check
beside the place in use and on Cancel. The busy spinner is grey. The sheet title uses `type.title`, row details
`type.rowDetail`, and row titles are 17 regular (lineHeight 22) so the part you typed is the bold, as in Maps.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p20/`): before/ and after/ `sheet.png`, `typed.png`, `selected.png`, `x.png`.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-25 · Trails list: the no-results state

Finished by the main session: the pass hung while writing this entry, after the edit and checks. After shots
weren't taken (the screenshot script kept timing out).

**What was wrong** (was part of queue item 3): the no-results state used a bold title and navy 15 semibold links,
with a "+" beside one link and not the other, unlike every other empty state (`EmptyState`: one regular grey
line, then grey pills).

**What changed** (`src/app/(tabs)/trails.tsx`): the line is 17 regular grey; the actions are `PillButton`s in a
wrapping row: "Search all trails" (only while a status filter is on) or "Show all trails", then "Add “…” as a
new trail" / "Add a new trail". The "+" glyph is gone: "Add" already says it.

**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p21/`): before/`list.png`, `none.png`, `x.png`. No after shots.

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

**Note for the next pass:** `scripts/design/shoot.mjs` runs took 15–60 minutes and ended in a TimeoutError
this session; set a short timeout on every shot run and stop rather than retry if it hangs.

### 2026-11-25 · Trails list: a pressed card

**What was wrong** (craft, colour): held on its words, the whole card faded to 0.75, so the grey lines went
grey-on-grey (DESIGN §5: pressed things fill, they don't fade the text). Held on the photo, the biggest part of the
card, nothing happened at all: each photo is its own button inside the card, so the card never saw the press.
**What changed:** one pressed state for the card, set from the card and from the photo. Held anywhere, the photo
darkens a step (`overlay.pressed`, black 20%, new token) under the tag, heart and corner map; the words don't move
or fade. Route-only cards (no photo yet) darken the same way. VoiceOver is unchanged.
**Variants:** the wash at 12% (too faint on a photo, kept 20%); the card scaling to 0.97 like the App Store (dropped:
the words shift and, without a spring, it snaps). Location access (old item 2) looked at and left: it mirrors iOS.
**Files:** `src/components/trails/trail-card.tsx`, `trail-media.tsx`, `photo-pager.tsx`, `src/theme.ts`, DESIGN §5.
**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p22/`):
`before/` and `after/` `press-photo.png`, `press-name.png`; `after/crop-press-*.png`; variant `after-b/`. Shot with a
small press-and-hold script (`p22/tools/press.mjs`, 150 s alarm), not `shoot.mjs`, which can't hold a press.
**Checks:** `npx tsc --noEmit` and `npx expo lint` pass. Not checked on a phone: native press timing inside the
swiping photos (iOS delays touches in a scroll view, so a swipe shouldn't flash the wash).

### 2026-11-25 · Settings, small follow-ups

**What was wrong.** Density/text: "BORP" and "On this phone" were captions over one row each, and "BORP" said
the row's own word again; the saved trails sat three groups below the switch that saves them. Wording: `Offline
trails · 1 · 18 MB`, a bare "1" before the size.
**What changed:** Offline trails (now `18 MB`; the count is in its hint) sits under "Save nearby trails for
offline", Waiting to send under "Upload media on Wi-Fi only", Volunteer with BORP ends Surveying. Two captions and
two group gaps gone (~150pt shorter). Prototype row and version line kept (testers). DESIGN §6 Sub-screens: no
caption over a lone row that repeats it. Navy switches → Proposals. No variant: the structure was clear.
**Files:** `src/app/account/settings.tsx`, `DESIGN.md`, `.claude/design-log.md`.
**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/`):
before/`settings.png`, `s1.png`, `s2.png` → after/ the same. Not shot: Waiting to send (needs offline), Bonnie's
Settings (Volunteer row hidden for admins, same code path as before).
**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-11-25 · BORP's side: a volunteer's page

**What was wrong.** Text/so-what: the email sat beside a 72 grey-initials disc as a lone grey line, then again as an
`Email` row, truncated (`maya.chen@example.c…`); a person with no contact had it only up top. Hierarchy: the disc
sat between the subtitle and the content. Density: ~70 between sections (gap 36 + the headings' slack). Alignment:
"+ Assign a trail" started its words 38 in, under nothing; the trail names above start 70 in. "Reach them by" said
what the number already says.
**What changed:** the photo leads the title (new `lead` slot on `SubScreen`; the frosted bar takes the title over
that much later), like Contacts. Reach rows are the number or address itself, 17 black (their way first, then the
account email if different; "Calls them" stays in the hint). Assign a trail is an `AdminRow` with the + centred in the
pictures' column. Sections 16 apart (24 on a request page). Header comment updated; DESIGN §6 BORP's side.
**Variants:** none built. If the grey initials over the name read as filler, the other choice is a photo only for
people who have one (initials say nothing the name under them doesn't).
**Files:** `src/app/admin/volunteer/[id]/index.tsx`, `src/components/account/parts.tsx`, `DESIGN.md`.
**Shots** (`/private/tmp/claude-501/-Users-jessmac-Documents-projects-borp/f6f08a89-cf6d-4ff0-81aa-4d8a17b78e2f/scratchpad/p24/`): before/ and after/
`maya.png`, `rosa.png`, `daniel.png`. Not shot: the title tucking into the bar on scroll.
**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

### 2026-12-03 · The designer's answers, and seeing every pin (main session)

**Decided** (from Proposals): switches black, not navy (an on switch doesn't need you; chosen chips and tiles are
black). The voice tile stays grey while recording and its mic grows into the red `■ 0:04` capsule the session and
trailhead use (the designer liked red but not a whole red box). Pins close together just overlap: no clustering,
no fan-out. Copy: the obstacle verdict is "Higher than 2 in" and its guideline "2 in high or less" (the trail
guideline allows 2 in, so `meets` is now `v <= 2`, and BORP's merge rule `> 2`); primer cards 1 and 3 keep one idea
each; a steep re-check reads `7.2% · Over 5%`; Sent's thanks has no check (the first step has it); the review step
says "Usually within a week".

**New: every pin at once** (the designer asked how to see all pins while walking). The session map follows you at
one zoom, so pins behind you scroll off; the Pins list sat under Re-check first in the sheet. A 44 glass button above
the sheet's right edge zooms out to the trail, you, your pins and the open spots (the image scales; you and the pins
keep their size and are placed on top; the walked line keeps its weight). It turns into the location arrow to
follow you; Drop pin goes back to following. Hidden while a pin is being dropped or edited.

**Screenshot script:** `shoot.mjs` now gives up on any step after 20 s and on the whole run after `SHOT_TIMEOUT`
(120 s), exits 2 with the step it was on, waits for `load` (not `networkidle`, which the dev server's live-reload
socket can hold open), and launches Chromium with a fake mic.

**Files:** `src/components/survey/session-map.tsx`, `src/app/survey/[id]/session.tsx`, `src/components/survey/pin-sheet.tsx`,
`src/components/account/parts.tsx`, `src/app/survey/[id]/sent.tsx`, `src/components/survey/summary.tsx`,
`src/data/survey.ts`, `src/data/trails.ts`, `src/data/review.ts`, `scripts/design/shoot.mjs`, `DESIGN.md`.

**Not checked:** on a phone (the zoom uses a scale transform with `transformOrigin` and animated stroke widths;
checked on web only); the Sent screen (needs a full send).

**Checks:** `npx tsc --noEmit` and `npx expo lint` pass.

