// Design tokens from the Figma file (BORP › "creating an account").

export const colors = {
  navy: '#151752', // brand, welcome background, links
  ink: '#000000', // primary text, primary button
  stone: '#343330', // icons
  muted: '#7a7b78', // subtitles, helper text
  // Text steps are black at falling opacity, so greys stay neutral and layer cleanly. Lighter steps than
  // before so the hierarchy reads at a glance (close to iOS label colours): secondary 5:1 (supporting
  // text, still AA), tertiary 3.4:1 (captions, units, dates; like iOS secondaryLabel), quaternary for
  // chevrons, placeholders and resting glyphs that aren't text to read.
  secondary: 'rgba(0,0,0,0.56)',
  tertiary: 'rgba(0,0,0,0.45)',
  quaternary: 'rgba(0,0,0,0.26)',
  hairline: 'rgba(0,0,0,0.1)',
  // True neutral: the old #f2f2f4 leaned blue and read lilac beside warm trail photos. Pressed fills are #e8e8e8
  fill: '#f2f2f2', // quiet filled controls: chips, steppers, pressed rows
  line: '#bdbdbd', // input + card borders
  disabled: '#cecece', // disabled button
  fieldReadonly: '#f6f6f6',
  tint: '#f7f8ff', // magic-link card
  ok: '#018530', // password rule met
  error: '#c4320a', // not in Figma yet: wrong-password state
  soft: '#f9f9f9', // secondary button
  legal: '#c6c6c6', // welcome legal text
  eye: '#9b9b9b',
  white: '#ffffff',
  heart: '#ff385c', // a saved trail's heart, the one red outside recording (Airbnb-style)
} as const;

// Added for the trail screens (not in the auth Figma frames yet): status tints and map colours.
export const trailColors = {
  hair: '#e6e6e6', // dividers inside cards
  okTint: '#edf7f0',
  amber: '#9a5300', // "check this" status
  amberTint: '#fff4e3',
  amberText: '#5c3300',
  mapLand: '#f2f4ef',
  mapLine: '#dde2d6', // contour
  mapIndex: '#cdd4c5', // every 5th contour
  mapWood: '#e5ecdd',
  mapWater: '#d6e6ee',
  mapLabel: '#858c80',
  mapWaterLabel: '#6f8f9e',
} as const;

// SF Pro is the iOS system font, so no fontFamily is needed there.
// Figma weights 510 / 590 map to the nearest available system weights.
export const type = {
  sectionTitle: { fontSize: 28, fontWeight: '600' },
  subheader: { fontSize: 14, fontWeight: '400', color: colors.muted },
  label: { fontSize: 14, fontWeight: '500', letterSpacing: 0.1 },
  input: { fontSize: 15, fontWeight: '400' },
  description: { fontSize: 14, fontWeight: '400', letterSpacing: -0.2, color: colors.muted },
  button: { fontSize: 15, fontWeight: '500' },
} as const;

// Layout constants measured from the 402pt-wide Figma frames.
export const layout = {
  gutter: 22, // content side padding
  navInset: 16, // back / close button inset
  headerTop: 73 - 62, // nav button top, below the 62pt status bar
  contentTop: 160 - 62, // title block top, below the status bar
  fieldHeight: 47,
  buttonHeight: 47.41,
} as const;

/**
 * Springs. Bounce once, and only when something arrives (a pin lands, a check appears, a menu opens);
 * anything that slides or resizes glides in with no overshoot. Reanimated 4's defaults are heavy
 * (mass 4, stiffness 900), so a spring given only `damping` wobbles ten times or more: use these instead.
 * withSpring(to, spring.pop) · ZoomIn.springify(spring.pop.duration).dampingRatio(spring.pop.dampingRatio)
 */
export const spring = {
  /** One small overshoot, then still. */
  pop: { dampingRatio: 0.65, duration: 420 },
  /** Settles without overshooting. */
  glide: { dampingRatio: 1, duration: 380 },
} as const;
