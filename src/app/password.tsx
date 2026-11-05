// Figma: Creating an Account 06 (empty) / 05 (hidden) / 04 (shown).
// With mode=reset (from "Forgot password?") it sets a new password and signs the user in.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { CheckCircle, Eye, EyeSlash, XSmall } from '@/components/icons';
import { AuthScreen, Button, Field, Heading } from '@/components/ui';
import { findAccount } from '@/data/accounts';
import { finishAuth } from '@/state/finish';
import { useSignUp } from '@/state/sign-up';
import { colors, type } from '@/theme';

export default function PasswordScreen() {
  const signUp = useSignUp();
  const reset = useLocalSearchParams<{ mode?: 'reset' }>().mode === 'reset';
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const rules = [
    { label: 'At least 10 character', met: password.length >= 10 },
    { label: 'Contains a special character', met: /[^A-Za-z0-9\s]/.test(password) },
  ];
  const valid = rules.every(r => r.met);
  const submit = () => {
    if (!valid) return;
    if (!reset) return router.push('/profile');
    const name = findAccount(signUp.email)?.name.split(' ')[0];
    finishAuth(name ? `Password updated. Welcome back, ${name}!` : 'Password updated', signUp.reset);
  };

  return (
    <AuthScreen nav="back" keyboard>
      {reset ? (
        <Heading title="Create a new password" subtitle="You’ll use it the next time you sign in" />
      ) : (
        <Heading title="Your email is verified" subtitle="Please enter your password" />
      )}
      <View style={styles.fields}>
        <Field label="Email" readOnly value={signUp.email} />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          autoFocus
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="go"
          onSubmitEditing={submit}
          right={
            password ? (
              <Pressable
                onPress={() => setVisible(v => !v)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={visible ? 'Hide password' : 'Show password'}>
                {visible ? <EyeSlash /> : <Eye />}
              </Pressable>
            ) : null
          }
        />
        <View style={styles.rules} accessibilityLiveRegion="polite">
          {rules.map(r => (
            <View key={r.label} style={styles.rule}>
              {r.met ? <CheckCircle /> : <XSmall />}
              <Text style={[type.description, r.met && { color: colors.ok }]}>{r.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.spacer} />
      <Button label="Continue" disabled={!valid} onPress={submit} style={styles.cta} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 13 },
  rules: { gap: 8 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  spacer: { flex: 1 },
  cta: { marginBottom: 12 },
});
