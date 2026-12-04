import { type ComponentRef, type ReactNode, type Ref, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { colors, layout, type } from '@/theme';
import { CaretDown, CaretLeft, Close, MagnifyingGlass, XSmall } from './icons';
import { BorpLogo } from './logo/borp-logo';
import { RollingLoader } from './logo/rolling-loader';

/* ---------- Screen shell: white, status bar, Borp header ---------- */

/** Air under the bottom button: above the home indicator at rest, above the keyboard while typing. */
export const BUTTON_GAP = 16;

type ScreenProps = {
  /** "back" puts a caret on the left, "close" puts an × on the right (Figma 10/09). */
  nav?: 'back' | 'close';
  /** Wraps content so the bottom button rides above the keyboard. */
  keyboard?: boolean;
  children: ReactNode;
};

export function AuthScreen({ nav = 'back', keyboard = false, children }: ScreenProps) {
  const { bottom } = useSafeAreaInsets();
  // The bottom button clears the home indicator, the same height as on the welcome screen
  const body = <View style={[styles.body, { paddingBottom: bottom + BUTTON_GAP }]}>{children}</View>;
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <BorpLogo variant="wordmark" width={86.47} />
        <NavButton kind={nav} onPress={() => router.back()} />
      </View>
      {keyboard ? (
        // With the keyboard up the home-indicator room goes under the keys, so the button sits BUTTON_GAP above them
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={-bottom}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

function NavButton({ kind, onPress }: { kind: 'back' | 'close'; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={kind === 'back' ? 'Back' : 'Close'}
      style={({ pressed }) => [styles.navButton, kind === 'close' ? styles.navRight : styles.navLeft, pressed && styles.pressed]}>
      {kind === 'back' ? <CaretLeft /> : <Close />}
    </Pressable>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.heading}>
      <Text style={[type.sectionTitle, styles.ink]} accessibilityRole="header">
        {title}
      </Text>
      <Text style={type.subheader}>{subtitle}</Text>
    </View>
  );
}

/* ---------- Button ---------- */

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: 'primary' | 'soft';
  /** regular: the auth screens' 47pt (Figma). large: 56pt, for the main action at the bottom of a screen
   *  (Start survey, Save, Send) and capture actions: easy to hit with gloves on. */
  size?: 'regular' | 'large';
  /** Shows the spinning-wheel loader and greys the button out. */
  loading?: boolean;
  icon?: ReactNode;
  /** 0–1 while disabled: the button fills up as the steps it waits on get done, then turns black. */
  progress?: number;
  style?: ViewStyle;
};

export function Button({ label, variant = 'primary', size = 'regular', loading, disabled, icon, progress, style, ...rest }: ButtonProps) {
  const off = disabled || loading;
  const filling = off && !loading && progress !== undefined;
  return (
    <Pressable
      {...rest}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => [
        styles.button,
        size === 'large' && styles.buttonLarge,
        variant === 'soft' && styles.buttonSoft,
        off && styles.buttonDisabled,
        filling && styles.buttonFilling,
        pressed && !off && styles.buttonPressed,
        style,
      ]}>
      {filling ? <ProgressFill progress={progress} /> : null}
      {loading ? <RollingLoader size={28} /> : icon}
      <Text style={[type.button, { color: filling ? colors.secondary : variant === 'soft' && !off ? colors.ink : colors.white }]}>{label}</Text>
    </Pressable>
  );
}

function ProgressFill({ progress }: { progress: number }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(progress);
  useEffect(() => {
    p.set(reduce ? progress : withTiming(progress, { duration: 280, easing: Easing.out(Easing.quad) }));
  }, [progress, reduce, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.get() * 100}%` }));
  return <Animated.View style={[styles.progressFill, fill]} />;
}

/** Secondary action beside content (Download, Resume): grey fill and a black label, like the chips.
 *  `compact` is the 36pt pill inside a banner (Undo, Add details), with hit slop so it still takes a thumb. */
export function PillButton({
  label,
  icon,
  onPress,
  accessibilityLabel,
  compact,
  solid,
  style,
}: {
  label: string;
  icon?: ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
  compact?: boolean;
  /** Black with white words: a pill that invites you to add something, not a way around. */
  solid?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={compact ? 10 : 4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.pill, compact && styles.pillCompact, solid && styles.pillSolid, pressed && (solid ? styles.pillSolidPressed : styles.pillPressed), style]}>
      {icon}
      <Text style={[styles.pillText, solid && styles.pillTextSolid]}>{label}</Text>
    </Pressable>
  );
}

/* ---------- Text link ---------- */

export function TextLink({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={8} accessibilityRole="link" accessibilityState={{ disabled: !!disabled }}>
      {({ pressed }) => <Text style={[styles.link, pressed && styles.pressed]}>{label}</Text>}
    </Pressable>
  );
}

/* ---------- Text field ---------- */

type FieldProps = TextInputProps & {
  label?: string;
  /** Read-only grey field (Figma: verified email on the password screen). */
  readOnly?: boolean;
  right?: ReactNode;
  containerStyle?: ViewStyle;
  /** Gap between label and input: 6 on email/password, 8 on profile. */
  labelGap?: number;
  /** Shows a red border and this message under the field. */
  error?: string;
  /** outline: the auth screens' field, from Figma. filled: grey, no outline, like the chips, stepper and note
   *  fields it sits among (How you go, Personal info), with its label as a grey 15 line. */
  variant?: 'outline' | 'filled';
  ref?: Ref<TextInputRef>;
};

export type TextInputRef = ComponentRef<typeof TextInput>;

export function Field({ label, readOnly, right, containerStyle, labelGap = 6, error, variant = 'outline', style, ref, ...input }: FieldProps) {
  return (
    <View style={[{ gap: labelGap }, containerStyle]}>
      {label ? <Text style={variant === 'filled' ? styles.labelQuiet : [type.label, styles.ink]}>{label}</Text> : null}
      <View style={[styles.input, variant === 'filled' && styles.inputFilled, readOnly && styles.inputReadonly, !!error && styles.inputError]}>
        <TextInput
          ref={ref}
          editable={!readOnly}
          placeholderTextColor={colors.muted}
          selectionColor={colors.selection}
          accessibilityLabel={label}
          style={[type.input, styles.inputText, readOnly && styles.inputTextReadonly, right ? { paddingRight: 48 } : null, style]}
          {...input}
        />
        {right ? <View style={styles.inputRight}>{right}</View> : null}
      </View>
      {error ? (
        <Text style={[type.description, styles.errorText]} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------- Search bar ---------- */

type SearchBarProps = TextInputProps & {
  /** Leading icon; the magnifying glass by default. */
  icon?: ReactNode;
  /** Makes the bar a button that shows `value` with a caret, e.g. the "Near …" location bar. */
  onPress?: () => void;
  /** Trailing action. Without one, a typeable bar shows a clear button while it has text. */
  right?: ReactNode;
  containerStyle?: ViewStyle;
  /** The text input, e.g. to focus it from a search button elsewhere. */
  ref?: Ref<TextInputRef>;
};

/** Filled search field from the Trails list; also used by the location picker. */
export function SearchBar({ icon = <MagnifyingGlass color={colors.secondary} />, onPress, right, containerStyle, value, onChangeText, accessibilityLabel, style, ref, ...input }: SearchBarProps) {
  const clear =
    !onPress && value && onChangeText ? (
      <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
        <XSmall color={colors.stone} />
      </Pressable>
    ) : null;
  return (
    <View style={[styles.searchBar, containerStyle]}>
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          style={({ pressed }) => [styles.searchPick, pressed && styles.pressed]}>
          {icon}
          <Text style={styles.searchText} numberOfLines={1}>
            {value}
          </Text>
          <CaretDown color={colors.stone} strokeWidth={1.5} />
        </Pressable>
      ) : (
        <>
          {icon}
          <TextInput
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            placeholderTextColor={colors.secondary}
            selectionColor={colors.selection}
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel={accessibilityLabel ?? input.placeholder}
            style={[styles.searchText, styles.searchInput, style]}
            {...input}
          />
        </>
      )}
      {right ?? clear}
    </View>
  );
}

/* ---------- Styles ---------- */

// Logo is vertically centred in this band; the nav button sits 11pt from its top (Figma y 73 − status bar 62).
const HEADER_HEIGHT = 62;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.white },
  header: { height: HEADER_HEIGHT, justifyContent: 'center', alignItems: 'center' },
  body: { flex: 1, paddingHorizontal: layout.authGutter, paddingTop: layout.contentTop - HEADER_HEIGHT },
  ink: { color: colors.ink },
  navButton: {
    position: 'absolute',
    top: layout.headerTop,
    padding: 8,
    borderRadius: 30,
    backgroundColor: colors.white,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 4.7,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  navLeft: { left: layout.navInset },
  navRight: { right: layout.navInset - 1 },
  pressed: { opacity: 0.6 },
  link: { fontSize: 15, fontWeight: '500', color: colors.navy, textDecorationLine: 'underline', fontVariant: ['tabular-nums'] },
  heading: { gap: 16, marginBottom: 36 },
  button: {
    height: layout.buttonHeight,
    borderRadius: 24,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonLarge: { height: 56, borderRadius: 28 },
  buttonSoft: { backgroundColor: colors.soft },
  buttonDisabled: { backgroundColor: colors.disabled },
  // Waiting on steps: a light track that fills with the disabled grey
  buttonFilling: { backgroundColor: colors.fill, overflow: 'hidden' },
  progressFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.disabled },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: colors.fill },
  pillCompact: { height: 36, paddingHorizontal: 14, borderRadius: 18 },
  pillPressed: { backgroundColor: colors.pressed },
  pillText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  pillSolid: { backgroundColor: colors.ink },
  pillSolidPressed: { backgroundColor: colors.ink, opacity: 0.8 },
  pillTextSolid: { color: colors.white },
  buttonPressed: { transform: [{ scale: 0.985 }], opacity: 0.9 },
  input: {
    height: layout.fieldHeight,
    borderWidth: 0.5,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
  inputFilled: { borderWidth: 0, backgroundColor: colors.fill },
  labelQuiet: { fontSize: 15, color: colors.secondary },
  inputReadonly: { backgroundColor: colors.fieldReadonly, borderWidth: 0.3 },
  inputError: { borderColor: colors.error, borderWidth: 1 },
  errorText: { color: colors.error },
  // outlineWidth only affects web previews (removes the browser focus ring the design doesn't have)
  inputText: { height: '100%', paddingHorizontal: 16.5, color: colors.ink, outlineWidth: 0, outlineColor: 'transparent' },
  inputTextReadonly: { color: colors.tertiary },
  inputRight: { position: 'absolute', right: 11.5, top: 11.5 },
  // Filled rather than outlined, like the system search field
  searchBar: {
    height: 48,
    backgroundColor: colors.fill,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  searchPick: { flex: 1, height: '100%', flexDirection: 'row', alignItems: 'center', gap: 10 },
  // minWidth 0: lets the field narrow (e.g. beside the docked filter) without pushing the icon out
  searchText: { flex: 1, minWidth: 0, fontSize: 15, color: colors.ink },
  // outlineWidth/outlineColor only affect web previews
  searchInput: { height: '100%', backgroundColor: 'transparent', borderWidth: 0, outlineWidth: 0, outlineColor: 'transparent' },
});
