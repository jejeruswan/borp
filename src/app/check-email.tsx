// Figma: Creating an Account 08 (Resend in 30s) / 07 (Verifying...).
// Also used for "Forgot password?" (mode=reset), which then asks for a new password.
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Envelope } from '@/components/icons';
import { AuthScreen, Button, TextLink } from '@/components/ui';
import { useSignUp } from '@/state/sign-up';
import { colors } from '@/theme';

const RESEND_SECONDS = 30;
const FAKE_VERIFY_MS = 2200;

export default function CheckEmailScreen() {
  const { email } = useSignUp();
  const { mode } = useLocalSearchParams<{ mode?: 'reset' }>();
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [verifying, setVerifying] = useState(false);
  const verifyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (secondsLeft === 0) return;
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  useEffect(() => () => clearTimeout(verifyTimer.current), []);

  // Prototype: "Open email app" stands in for tapping the magic link in the email.
  const openMail = () => {
    setVerifying(true);
    verifyTimer.current = setTimeout(() => {
      setVerifying(false);
      router.push(mode === 'reset' ? { pathname: '/password', params: { mode } } : '/password');
    }, FAKE_VERIFY_MS);
  };

  return (
    <AuthScreen nav="back">
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Please check your email to finish</Text>
        <View style={styles.inner}>
          <View style={styles.sent}>
            <View style={styles.bubble}>
              <Envelope />
            </View>
            <View style={styles.lines}>
              <Text style={styles.sentTo}>A magic link has been sent to</Text>
              <Text style={styles.email}>{email}</Text>
            </View>
          </View>
          <TextLink
            label={secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend link'}
            disabled={secondsLeft > 0}
            onPress={() => setSecondsLeft(RESEND_SECONDS)}
          />
        </View>
      </View>

      <Button
        label={verifying ? 'Verifying...' : 'Open email app'}
        loading={verifying}
        onPress={openMail}
        style={styles.cta}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 280 - 160, // Figma: card at y 280, content block normally starts at y 160
    marginHorizontal: 16 - 22,
    padding: 16,
    gap: 24,
    alignItems: 'center',
    borderWidth: 0.3,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  cardTitle: { fontSize: 16, fontWeight: '500', color: colors.ink },
  inner: { alignSelf: 'stretch', alignItems: 'center', gap: 24 },
  sent: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 20,
    backgroundColor: colors.tint,
    borderWidth: 0.3,
    borderColor: colors.line,
    borderRadius: 8,
  },
  bubble: {
    padding: 11.2,
    borderRadius: 42,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6.58,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  lines: { alignItems: 'center', gap: 4 },
  sentTo: { fontSize: 13, color: colors.ink },
  email: { fontSize: 14, fontWeight: '500', color: colors.ink },
  // Figma: button top at y 767 → 60pt above the bottom of the screen
  cta: { position: 'absolute', left: 22, right: 22, bottom: 60 },
});
