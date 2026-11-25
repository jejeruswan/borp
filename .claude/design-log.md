# Design polish log

Written by the design-polish agent (`.claude/agents/design-polish.md`), one entry per pass. Nothing here
is committed by the agent: review the diff and commit what you like.

## Queue

1. Pin flow, small follow-ups — a chosen What's here? tile still wears a navy outline (seen going Back from
   Measure), while chosen chips are black; check whether black would be calmer. The Show what you saw note
   field is a tall grey box under three grey tiles: maybe a plain hairline field instead. While a note
   records, the voice tile is still a pink `recordingTint` tile (`captureTileRec`), the last pink left (the
   wrap-up's went in the wrap-up pass). Check whether red + stop square + time alone says it, as in the session; if so,
   `colors.recordingTint` can go.
2. Session map, pins close together — pins dropped a few seconds apart (and the last survey's grey spot
   beside them) pile up into one overlapping stack at the default zoom; the mic pin hides under the next one.
   Look at clustering or a small offset (Apple Maps groups them) — map code, so check with the designer first.
3. Get ready and wrap-up, re-check rows — Get ready's lead with a plain black glyph and the wrap-up's "From
   last time" rows with a 20pt grey line glyph, while the same items in the session's sheet lead with the grey
   last-survey disc (`SpotGlyph`) that sits on the map. Leading with the grey disc in both would teach the mark
   before the walk and recall it after. Small; `SpotGlyph` lives in `session.tsx`, so move it next to
   `PinBubble` in `session-map.tsx` first.
4. A sent survey, second look (`submission-body.tsx`, shared with Profile › a survey) — the "Your pins" map is
   1.1× the screen width tall even with one pin, so the pin list starts below the fold on Sent; the body mixes
   pin rows (15 semibold + 15) with trailhead rows (17 regular, 22pt glyphs) one section apart. Check one row
   style for both, and a shorter map frame when the route allows.
5. Grade and surface (`src/app/trail/[id]/access.tsx`), the trail page's one sub-page: not looked at yet.
   Check it against the trail page's new rhythm and type (40 / 16, no 16s or 12s).
6. Trail page, small follow-ups — the unset "Set how you go on trails" caption is a 44pt tall link
   (`headTall`), so the gap from the title block above it is ~12pt bigger than with the 13pt "Within limits"
   caption: the readings jump when someone sets how they go. The pin list's first row is filled grey at rest
   (it mirrors the preselected pin), which reads as pressed; check a lighter mark for "selected" there.
   BORP's preview (`admin/survey/[id]/preview.tsx`) wasn't shot this pass; its Photos caption now uses 16.
7. Choose a location (`src/app/location.tsx`, `location-access.tsx`): where "◎ Berkeley ⌄" and the nudge's
   fallback lead. Not looked at yet.
8. Trails list, small follow-ups — a pressed card fades to 0.75 opacity (photo and text together); DESIGN §5
   says pressed rows fill rather than fade, so check what a card should do (Airbnb dims the photo only). The
   no-results state's links ("Search all trails", "+ Add … as a new trail") are navy 15 semibold with an opacity
   press; fine by §7 (tertiary = navy text), but the "+" glyph beside one and not the other is worth a look.
9. Settings, small follow-ups — "Offline trails · 1 · 18 MB": the bare "1" next to the size reads oddly;
   "18 MB" alone, or a page listing the saved trails (with a remove per trail), would say it better. The
   Prototype row's detail line and the version footer are prototype-only. BORP's trail page (`admin/trail/[id]`)
   shows its Status chips as two plus one ("Up to date" alone on a row) and uses the outlined `Field`: part of
   BORP's side, item 10.
10. BORP's side, second look — a volunteer's page (`admin/volunteer/[id]`): the email sits beside a 72 avatar
   as a lone grey line, the "BORP volunteer" switch and "+ Assign a trail" lead with glyphs (the people glyph
   says nothing the words don't), the switch is navy, and sections sit ~70 apart. The survey review
   (`admin/survey/[id]`), merge and BORP's trail page weren't shot this pass. The Review tab's Approve pill is
   36 high in a 56 row (tap target under 48); check a hitSlop or the row's height.
11. Pin rows' "1 voice" (`PinSummary` in `src/components/survey/summary.tsx`): a pin with only a voice note
   reads `36 in · 1 voice` on Sent, Profile › a survey and BORP's review. "1 voice" isn't a phrase anyone says,
   and DESIGN §7 shows a pin's photo at the row's end instead of "1 photo"; a small mic glyph there (or
   "Voice note") would say it. Seen in pass 14.

## Done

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

## Proposals for the designer

- **Obstacle verdict copy** (`src/data/survey.ts`, `fails: '2 in or higher'`): now that the verdict stands alone
  under the reading, "2 in or higher" reads like a bare range. "Over 2 in high" would match DESIGN §3's
  "over 2 in" voice. Data copy, so left for you.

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

- **Primer copy** (`src/data/survey.ts`, `PRIMER`): the third card ("Talk, don't type") says three things:
  tap the mic, it works without signal, BORP reviews before it's published. Only the first matches the title
  and the mic above it. Trimming it to the mic sentence (offline is already said by "Map downloaded · Works
  without signal" on Get ready) would keep one idea per card. The first card's "so BORP can see what you saw"
  could go too. Data copy, so left for you.
- **"Allowed up to 200 ft"** on Get ready's Steepest grade re-check row (`7.2% · Allowed up to 200 ft`): a
  first-timer won't know it means a steep run is allowed for a short stretch. "Over 5% for 200 ft" or just
  "7.2%" would be plainer. Data copy (`src/data/trails.ts`), so left for you.

- **Sent says "sent" twice** (`sent.tsx`, `summary.tsx`). The thanks line has its check, and 40pt below it the
  first step is "Sent to BORP" with the same black check. DESIGN §7 asks for the thanks *with its mark*, so I
  kept both and only made the mark black. If you want one: keep the check on the thanks and let the steps start
  at "BORP reviews it" on this screen, or drop the thanks' check and let "Thanks, Jesslyn!" stand alone.
- **Step details** (`NextSteps` in `summary.tsx`): "Usually within a week. We'll let you know." and "Once
  approved, the trail page updates" are two explainer lines a first-timer may want, but "We'll let you know"
  is a promise the app doesn't keep yet (no notifications in the prototype). "Usually within a week" alone
  would be shorter and true. Copy, so left for you.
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
