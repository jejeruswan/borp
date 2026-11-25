// Phosphor-style line icons for the trail screens, drawn to match the Figma icon set (24 grid, round caps).
import Svg, { Circle, Path } from 'react-native-svg';

import type { Aid } from '@/state/account';
import { colors } from '@/theme';

export type IconName =
  | 'search' | 'pin' | 'locate' | 'recent' | 'history' | 'trails' | 'surveys'
  | 'width' | 'slope' | 'cross' | 'surface' | 'rock'
  | 'parking' | 'restroom' | 'sign' | 'water'
  | 'mic' | 'camera' | 'download' | 'tape' | 'battery' | 'chat' | 'pause' | 'play' | 'help'
  | 'flag' | 'trash' | 'edit' | 'level' | 'back' | 'image' | 'sort'
  | 'gear' | 'person' | 'next' | 'bell' | 'signOut' | 'upload' | 'lock' | 'eye' | 'storage' | 'book' | 'send' | 'check' | 'mail'
  | 'wheelchair' | 'directions' | 'plus' | 'x' | 'exclaim'
  | 'up' | 'inbox' | 'people' | 'merge' | 'blur'
  | 'manualChair' | 'powerChair' | 'scooter' | 'walker' | 'cane' | 'walking' | 'bike' | 'stroller' | 'more';

type Shape = { d?: string; circle?: [number, number, number] };

const SHAPES: Record<IconName, Shape[]> = {
  search: [{ circle: [10.5, 10.5, 6.75] }, { d: 'm15.5 15.5 5 5' }],
  pin: [{ d: 'M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21z' }, { circle: [12, 9.5, 2.5] }],
  locate: [{ d: 'M20.5 3.5 3.5 10.6l7.4 2.5 2.5 7.4z' }],
  recent: [{ circle: [12, 12, 8.25] }, { d: 'M12 7.5V12l3 2' }],
  // A clock turning back: what the last survey picked
  history: [{ d: 'M3.75 12a8.25 8.25 0 1 0 2.42-5.83L3.75 8.5' }, { d: 'M3.75 4v4.5h4.5' }, { d: 'M12 7.5V12l3 2' }],
  trails: [{ circle: [6, 18.5, 2] }, { circle: [18, 5.5, 2] }, { d: 'M8 18.5h7.75a3.25 3.25 0 0 0 0-6.5h-7.5a3.25 3.25 0 0 1 0-6.5H16' }],
  surveys: [{ d: 'M7 4.5H5.75A.75.75 0 0 0 5 5.25v15c0 .41.34.75.75.75h12.5c.41 0 .75-.34.75-.75v-15a.75.75 0 0 0-.75-.75H17' }, { d: 'M9 3h6v3H9zM9 10.5h6M9 14.5h6M9 18h3' }],
  width: [{ d: 'M3 5v14M21 5v14M6.5 12h11M9 9.5 6.5 12 9 14.5M15 9.5l2.5 2.5-2.5 2.5' }],
  slope: [{ d: 'M3 19.5h18V7z' }, { d: 'M15.5 19.5a4 4 0 0 0-1-2.7' }],
  cross: [{ d: 'M3 15.5 21 12.5M3 19.5h18M3 15.5v4M21 12.5v7' }],
  surface: [{ d: 'm12 4 9 4.5-9 4.5-9-4.5z' }, { d: 'm3 13 9 4.5 9-4.5' }],
  rock: [{ d: 'M3 19.5h18' }, { d: 'm5.5 19.5 2-6 4.5-3 4 1.5 3 7.5' }],
  parking: [{ d: 'M7 3.5h10a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z' }, { d: 'M10 16.5v-9h3a2.5 2.5 0 0 1 0 5h-3' }],
  restroom: [{ circle: [7.5, 4.5, 1.5] }, { circle: [16.5, 4.5, 1.5] }, { d: 'M5.5 8.5h4v6M7.5 8.5v12M16.5 8.5 14 15.5h5zM15.5 15.5v5M17.5 15.5v5' }],
  sign: [{ d: 'M12 3v18M8.5 21h7' }, { d: 'M5 5.5h11l3 3-3 3H5z' }],
  water: [{ d: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' }],
  // Survey screens
  mic: [{ d: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z' }, { d: 'M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21' }],
  camera: [{ d: 'M19.5 19.5h-15a1.5 1.5 0 0 1-1.5-1.5V8.25a1.5 1.5 0 0 1 1.5-1.5h3L9 4.5h6l1.5 2.25h3A1.5 1.5 0 0 1 21 8.25V18a1.5 1.5 0 0 1-1.5 1.5z' }, { circle: [12, 12.75, 3.5] }],
  download: [{ d: 'M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4.5 15.5v3.25c0 .41.34.75.75.75h13.5c.41 0 .75-.34.75-.75V15.5' }],
  tape: [{ circle: [10, 12, 6.5] }, { circle: [10, 12, 2] }, { d: 'M10 18.5h10.5v-3' }],
  battery: [{ d: 'M4 7.5h13a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 15V9A1.5 1.5 0 0 1 4 7.5zM21.5 10.5v3M6 10.5v3M9.5 10.5v3' }],
  chat: [{ d: 'M4.5 5h15a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H9.5L5 20v-3.5h-.5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z' }],
  pause: [{ d: 'M8.5 5.5v13M15.5 5.5v13' }],
  play: [{ d: 'M7 4.75v14.5L19 12z' }],
  help: [{ circle: [12, 12, 8.25] }, { d: 'M9.75 9.75a2.25 2.25 0 1 1 3.1 2.08c-.5.2-.85.68-.85 1.22v.45M12 16.25v.25' }],
  // Pin flow
  flag: [{ d: 'M5.5 21V4M5.5 4.5h11.75l-2.5 4 2.5 4H5.5' }],
  trash: [{ d: 'M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l.9 13.1c.05.8.71 1.4 1.5 1.4h6.2c.79 0 1.45-.6 1.5-1.4l.9-13.1M10 10.5v6M14 10.5v6' }],
  edit: [{ d: 'M15.5 4.5l4 4L9 19H5v-4z' }, { d: 'M13 7l4 4' }],
  level: [{ d: 'M3 15.5 21 9' }, { d: 'M4.5 18.5h15' }, { circle: [12, 12.25, 1.6] }],
  back: [{ d: 'M15 5l-7 7 7 7' }],
  sort: [{ d: 'M7.5 4.5v15M4 16l3.5 3.5L11 16M16.5 19.5v-15M13 8l3.5-3.5L20 8' }],
  image: [{ d: 'M4.5 4.5h15a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z' }, { d: 'm3.5 16 5-5 4 4 2.5-2.5 5 5' }, { circle: [15.5, 8.5, 1.5] }],
  // Finish survey + profile
  // Rounded teeth, like iOS's gearshape; the old straight-edged outline read as a jagged blob at 22pt
  gear: [
    { circle: [12, 12, 3] },
    {
      d: 'M12.22 2.5h-.44a1.8 1.8 0 0 0-1.8 1.8v.16a1.8 1.8 0 0 1-.9 1.56l-.39.22a1.8 1.8 0 0 1-1.8 0l-.13-.07a1.8 1.8 0 0 0-2.46.66l-.22.38a1.8 1.8 0 0 0 .66 2.46l.13.08a1.8 1.8 0 0 1 .9 1.55v.46a1.8 1.8 0 0 1-.9 1.56l-.13.08a1.8 1.8 0 0 0-.66 2.46l.22.38a1.8 1.8 0 0 0 2.46.66l.13-.07a1.8 1.8 0 0 1 1.8 0l.39.22a1.8 1.8 0 0 1 .9 1.56v.16a1.8 1.8 0 0 0 1.8 1.8h.44a1.8 1.8 0 0 0 1.8-1.8v-.16a1.8 1.8 0 0 1 .9-1.56l.39-.22a1.8 1.8 0 0 1 1.8 0l.13.07a1.8 1.8 0 0 0 2.46-.66l.22-.39a1.8 1.8 0 0 0-.66-2.46l-.13-.07a1.8 1.8 0 0 1-.9-1.57v-.45a1.8 1.8 0 0 1 .9-1.56l.13-.08a1.8 1.8 0 0 0 .66-2.46l-.22-.38a1.8 1.8 0 0 0-2.46-.66l-.13.07a1.8 1.8 0 0 1-1.8 0l-.39-.22a1.8 1.8 0 0 1-.9-1.56V4.3a1.8 1.8 0 0 0-1.8-1.8z',
    },
  ],
  person: [{ circle: [12, 8.5, 4] }, { d: 'M4.5 20.5a7.5 7.5 0 0 1 15 0' }],
  next: [{ d: 'M9 5l7 7-7 7' }],
  bell: [{ d: 'M6 16.5V10a6 6 0 0 1 12 0v6.5l1.5 2h-15zM10 20.5h4' }],
  signOut: [{ d: 'M10 4.5H5.25a.75.75 0 0 0-.75.75v13.5c0 .41.34.75.75.75H10M15.5 8l4 4-4 4M9.5 12h10' }],
  upload: [{ d: 'M12 15.5V4.5M7.5 9 12 4.5 16.5 9M4.5 15.5v3.25c0 .41.34.75.75.75h13.5c.41 0 .75-.34.75-.75V15.5' }],
  lock: [{ d: 'M5.25 9.5h13.5c.41 0 .75.34.75.75v9.5c0 .41-.34.75-.75.75H5.25a.75.75 0 0 1-.75-.75v-9.5c0-.41.34-.75.75-.75zM8 9.5V7a4 4 0 0 1 8 0v2.5' }],
  eye: [{ d: 'M12 5.5c-6.5 0-9 6.5-9 6.5s2.5 6.5 9 6.5 9-6.5 9-6.5-2.5-6.5-9-6.5z' }, { circle: [12, 12, 3] }],
  storage: [{ d: 'M4.5 5.5c0-1.1 3.4-2 7.5-2s7.5.9 7.5 2v13c0 1.1-3.4 2-7.5 2s-7.5-.9-7.5-2z' }, { d: 'M4.5 5.5c0 1.1 3.4 2 7.5 2s7.5-.9 7.5-2M4.5 12c0 1.1 3.4 2 7.5 2s7.5-.9 7.5-2' }],
  book: [{ d: 'M12 6.5c-1.8-1.3-4.3-2-7.5-2v14c3.2 0 5.7.7 7.5 2 1.8-1.3 4.3-2 7.5-2v-14c-3.2 0-5.7.7-7.5 2zM12 6.5v14' }],
  send: [{ d: 'M20.5 3.5 10.5 13.5M20.5 3.5l-6.5 17-3.5-7-7-3.5z' }],
  check: [{ d: 'm5 12.5 4.5 4.5L19 7.5' }],
  x: [{ d: 'm7 7 10 10M17 7 7 17' }],
  plus: [{ d: 'M12 5v14M5 12h14' }],
  wheelchair: [{ circle: [10, 4.5, 1.75] }, { d: 'M10 8v5.5h5.5l2.5 5' }, { d: 'M7 10.8a5.25 5.25 0 1 0 7.6 6.7' }],
  directions: [{ d: 'M12 2.8 21.2 12 12 21.2 2.8 12z' }, { d: 'M9.5 15v-2.5a1.5 1.5 0 0 1 1.5-1.5h4.5M13.5 8.5 16 11l-2.5 2.5' }],
  mail: [{ d: 'M3.5 6h17v12.5a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5z' }, { d: 'm3.5 6 8.5 7.5L20.5 6' }],
  // The dot is a near-zero stroke, so its round cap matches the bar's weight at any strokeWidth
  exclaim: [{ d: 'M12 5v8.5M12 18.5v.01' }],
  // BORP's side: send a message, the review tab, volunteers, folding two surveys into one, blurring a face
  up: [{ d: 'M12 19V5.5M6.5 11 12 5.5l5.5 5.5' }],
  inbox: [{ d: 'M3.5 13.5 6 5.25c.1-.45.5-.75.96-.75h10.08c.46 0 .86.3.96.75l2.5 8.25v5.25c0 .41-.34.75-.75.75H4.25a.75.75 0 0 1-.75-.75z' }, { d: 'M3.5 13.5h4.75l1.25 2.5h5l1.25-2.5h4.75' }],
  people: [{ circle: [9, 8.5, 3.25] }, { d: 'M3 19.5a6 6 0 0 1 12 0' }, { d: 'M15.5 5.6a3.25 3.25 0 0 1 0 5.8M17.5 14.2a6 6 0 0 1 3.5 5.3' }],
  merge: [{ d: 'M6 4v4.5a5 5 0 0 0 2 4l2.5 1.9a3.5 3.5 0 0 1 1.5 2.8V20M18 4v4.5a5 5 0 0 1-2 4l-1.7 1.3' }],
  blur: [{ circle: [12, 12, 8.25] }, { circle: [9, 9, 0.6] }, { circle: [15, 9, 0.6] }, { circle: [12, 12, 0.6] }, { circle: [9, 15, 0.6] }, { circle: [15, 15, 0.6] }],
  // How you go on trails: each kind drawn side on, facing right, so a named one ("Trail chair") still shows what it is
  manualChair: [{ circle: [9.5, 15.5, 5] }, { circle: [18, 19.5, 1.5] }, { d: 'M5 3.5h2v7.5h8.5l2 7' }],
  powerChair: [{ circle: [9, 18.5, 2.5] }, { circle: [17.5, 19.5, 1.5] }, { d: 'M6.5 3.5V11h9l1.5 7' }, { d: 'M6.5 13.5h7V16h-7z' }, { d: 'M10 8h5.5V6' }],
  scooter: [{ circle: [6, 19, 2] }, { circle: [18, 19, 2] }, { d: 'M8 19h8M11 19v-4.5M7 14.5h6.5M7 14.5v-4' }, { d: 'M16 19 17.5 5.5M15.5 5.5h4' }],
  walker: [{ circle: [17.5, 19.5, 1.5] }, { d: 'M5.5 5.5h10L17.5 18M8.5 5.5 6 21M7.25 13h9.25' }],
  cane: [{ d: 'M8 9V8a4 4 0 0 1 8 0v13' }],
  walking: [{ circle: [13, 4.5, 1.75] }, { d: 'M12.5 8.5 11 14.5l-3 6.5M11 14.5l2.5 2.5 1 4M12.5 8.5l-3.5 2-1 3M12.5 8.5l2 3 3 1' }],
  bike: [{ circle: [5.5, 16, 3.5] }, { circle: [18.5, 16, 3.5] }, { d: 'M5.5 16 9 9.5h7M9 9.5l3 6.5 4-6.5 2.5 6M7.5 7.5h3M14.5 6.5h2l-.5 3' }],
  // A pram: hood over the basket, the handle back at the pushing end
  stroller: [{ circle: [8, 19.5, 1.5] }, { circle: [17.5, 19.5, 1.5] }, { d: 'M6 10.5h13a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5z' }, { d: 'M6 10.5A6.5 6.5 0 0 1 12.5 4v6.5' }, { d: 'M6 10.5 3.5 6H2M10 15.5 8.8 18M15 15.5l1.4 2.5' }],
  // "Other": something they named themselves (iOS's ellipsis)
  more: [{ circle: [5.5, 12, 1.1] }, { circle: [12, 12, 1.1] }, { circle: [18.5, 12, 1.1] }],
};

/** The glyph for each way of going on trails. */
export const AID_ICON: Record<Aid, IconName> = {
  manual: 'manualChair',
  power: 'powerChair',
  scooter: 'scooter',
  walker: 'walker',
  cane: 'cane',
  walking: 'walking',
  bike: 'bike',
  stroller: 'stroller',
  other: 'more',
};

/**
 * Where a glyph looks centred, for glyphs whose drawing doesn't fill the 24 grid evenly (the cross slope
 * sits in the bottom half, the rock on a ground line). Measured from each glyph's bounds, nudged towards
 * its weight for the triangle. Glyphs not listed already look centred at 12, 12.
 */
const OPTICAL_CENTER: Partial<Record<IconName, [number, number]>> = {
  slope: [13, 14],
  cross: [12, 16],
  surface: [12, 10.75],
  rock: [12, 15],
  flag: [11.4, 12.5],
};

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Shift the glyph so it looks centred in a round container (pins, badges), instead of keeping its baseline. */
  optical?: boolean;
};

export function Icon({ name, size = 20, color = colors.stone, strokeWidth = 1.6, optical = false }: IconProps) {
  const common = { stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
  const [cx, cy] = (optical && OPTICAL_CENTER[name]) || [12, 12];
  return (
    <Svg width={size} height={size} viewBox={`${cx - 12} ${cy - 12} 24 24`}>
      {SHAPES[name].map((s, i) =>
        s.circle ? <Circle key={i} cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} {...common} /> : <Path key={i} d={s.d} {...common} />,
      )}
    </Svg>
  );
}

/** Heart for saved trails: outline to save, filled once saved. `fill` paints the inside a different colour from the outline. */
export function Heart({ filled = false, fill, size = 20, color = colors.stone, strokeWidth = 1.7 }: Omit<IconProps, 'name'> & { filled?: boolean; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 20.25 4.9 13.3C3.55 11.98 2.75 10.5 2.75 8.75A4.75 4.75 0 0 1 7.5 4c1.75 0 2.95.62 4.5 2.15C13.55 4.62 14.75 4 16.5 4a4.75 4.75 0 0 1 4.75 4.75c0 1.75-.8 3.23-2.15 4.55z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        fill={fill ?? (filled ? color : 'none')}
      />
    </Svg>
  );
}

/** Location arrow struck through, for "location is off". `knockout` is the surface colour, so the slash cuts a gap in the arrow. */
export function LocateOff({ size = 20, color = colors.stone, knockout = colors.white, strokeWidth = 1.8 }: Omit<IconProps, 'name'> & { knockout?: string }) {
  const common = { strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={SHAPES.locate[0].d} stroke={color} {...common} />
      <Path d="M3.5 3.5 20.5 20.5" stroke={knockout} {...common} strokeWidth={strokeWidth + 3} />
      <Path d="M3.5 3.5 20.5 20.5" stroke={color} {...common} />
    </Svg>
  );
}
