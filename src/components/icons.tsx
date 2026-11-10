// Phosphor icons used in the Figma file, exported from Figma as SVG.
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

type IconProps = { size?: number; color?: string };

const stroke = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

export function CaretLeft({ size = 24, color = colors.stone }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M15 19.5L7.5 12L15 4.5" stroke={color} strokeWidth={2} {...stroke} />
    </Svg>
  );
}

export function CaretDown({ size = 16, color = colors.ink, strokeWidth = 1.2 }: IconProps & { strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M13 6L8 11L3 6" stroke={color} strokeWidth={strokeWidth} {...stroke} />
    </Svg>
  );
}

export function MagnifyingGlass({ size = 16, color = colors.secondary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0ZM10.5356 10.5356L14 14" stroke={color} strokeWidth={1.5} {...stroke} />
    </Svg>
  );
}

export function Plus({ size = 20, color = colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3.75 12h16.5M12 3.75v16.5" stroke={color} strokeWidth={2} {...stroke} />
    </Svg>
  );
}

/** Filled house — the active Home tab. */
export function HouseFill({ size = 24, color = colors.stone }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M21 11.25v9a.75.75 0 0 1-.75.75H15a.75.75 0 0 1-.75-.75v-4.875a.375.375 0 0 0-.375-.375h-3.75a.375.375 0 0 0-.375.375v4.875a.75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75v-9a1.5 1.5 0 0 1 .44-1.06l7.5-7.5a1.5 1.5 0 0 1 2.12 0l7.5 7.5c.28.28.44.66.44 1.06Z"
      />
    </Svg>
  );
}

/** Outline house — the Home tab when inactive. */
export function House({ size = 24, color = colors.stone }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M9.75 20.25v-6h4.5v6h6v-9a.75.75 0 0 0-.22-.53l-7.5-7.5a.75.75 0 0 0-1.06 0l-7.5 7.5a.75.75 0 0 0-.22.53v9h6Z"
        stroke={color}
        strokeWidth={2}
        {...stroke}
      />
    </Svg>
  );
}

export function Close({ size = 24, color = colors.stone }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M18.75 5.25L5.25 18.75M18.75 18.75L5.25 5.25" stroke={color} strokeWidth={2} {...stroke} />
    </Svg>
  );
}

export function XSmall({ size = 16, color = colors.muted }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M12.5 3.5L3.5 12.5M12.5 12.5L3.5 3.5" stroke={color} strokeWidth={1} {...stroke} />
    </Svg>
  );
}

export function CheckCircle({ size = 16, color = colors.ok }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path
        fill={color}
        d="M8 1.5A6.5 6.5 0 1 0 14.5 8 6.507 6.507 0 0 0 8 1.5Zm2.854 5.354-3.5 3.5a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 9.293l3.146-3.147a.5.5 0 0 1 .708.708Z"
      />
    </Svg>
  );
}

export function Eye({ size = 24, color = colors.eye }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 5.25C4.5 5.25 1.5 12 1.5 12s3 6.75 10.5 6.75S22.5 12 22.5 12 19.5 5.25 12 5.25Z" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" stroke={color} strokeWidth={1.5} {...stroke} />
    </Svg>
  );
}

export function EyeSlash({ size = 24, color = colors.eye }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4.5 3.75L19.5 20.25" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M14.5228 14.775C13.7868 15.4441 12.8152 15.7934 11.8217 15.7461C10.8281 15.6988 9.89409 15.2588 9.225 14.5228C8.55591 13.7868 8.20659 12.8152 8.25388 11.8217C8.30118 10.8281 8.74121 9.89409 9.47719 9.225" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M12.7059 8.31656C13.5032 8.46924 14.2294 8.87648 14.7754 9.47712C15.3214 10.0778 15.6578 10.8393 15.7341 11.6475" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M19.5572 15.8531C21.6009 14.0231 22.5 12 22.5 12C22.5 12 19.5 5.25 12 5.25C11.3505 5.24911 10.7021 5.30179 10.0612 5.4075" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M6.9375 6.43125C3.11531 8.36625 1.5 12 1.5 12C1.5 12 4.5 18.75 12 18.75C13.7574 18.7638 15.4927 18.3589 17.0625 17.5687" stroke={color} strokeWidth={1.5} {...stroke} />
    </Svg>
  );
}

export function Envelope({ size = 33.6, color = colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 33.6 33.6">
      <Path d="M29.4 7.35L16.8 18.9L4.2 7.35" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M4.2 7.35H29.4V25.2a1.05 1.05 0 0 1-1.05 1.05H5.25A1.05 1.05 0 0 1 4.2 25.2V7.35Z" stroke={color} strokeWidth={1.5} {...stroke} />
      <Path d="M14.5097 16.8L4.52419 25.9534M29.0758 25.9534L19.0903 16.8" stroke={color} strokeWidth={1.5} {...stroke} />
    </Svg>
  );
}

/** Four-colour Google "G". Its colours are Google's brand colours, so they stay here, not in the theme. */
export function GoogleG({ size = 19 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917Z" />
      <Path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691Z" />
      <Path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44Z" />
      <Path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917Z" />
    </Svg>
  );
}
