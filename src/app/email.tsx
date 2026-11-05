// Figma: Creating an Account 10 (empty) / 09 (filled).
// Existing accounts go to sign in; new emails get a magic link to start sign up.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AuthScreen, Button, Field, Heading } from '@/components/ui';
import { findAccount } from '@/data/accounts';
import { useSignUp } from '@/state/sign-up';
import { type } from '@/theme';

const isEmail = (v: string) => /^\S+@\S+\.\S{2,}$/.test(v.trim());

export default function EmailScreen() {
  const signUp = useSignUp();
  const [email, setEmail] = useState(signUp.email);
  const valid = isEmail(email);

  const submit = () => {
    if (!valid) return;
    signUp.setEmail(email.trim());
    router.push(findAccount(email) ? '/sign-in' : '/check-email');
  };

  return (
    <AuthScreen nav="close" keyboard>
      <Heading title="Continue with Email" subtitle="Sign in or sign up with your email" />
      <View style={styles.group}>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Text style={type.description}>We’ll send you a magic link. Click the link to verify.</Text>
      </View>
      <View style={styles.spacer} />
      <Button label="Continue" disabled={!valid} onPress={submit} style={styles.cta} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  spacer: { flex: 1 },
  cta: { marginBottom: 12 },
});
