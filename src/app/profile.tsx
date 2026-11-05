// Figma: Creating an Account 03 (empty) / 02 (name) / 01 (name + phone).
import { useRef, useState } from 'react';
import { ActionSheetIOS, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { CaretDown } from '@/components/icons';
import { AuthScreen, Button, Field, Heading, type TextInputRef } from '@/components/ui';
import { useAccount } from '@/state/account';
import { finishAuth } from '@/state/finish';
import { useSignUp } from '@/state/sign-up';
import { colors, layout, type } from '@/theme';

const COUNTRY_CODES = [
  { code: '+1', name: 'United States' },
  { code: '+44', name: 'United Kingdom' },
  { code: '+61', name: 'Australia' },
  { code: '+62', name: 'Indonesia' },
  { code: '+65', name: 'Singapore' },
  { code: '+81', name: 'Japan' },
  { code: '+91', name: 'India' },
];

export default function ProfileScreen() {
  const signUp = useSignUp();
  const { signIn } = useAccount();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+62');
  const phoneRef = useRef<TextInputRef>(null);

  const valid = name.trim().length > 0 && phone.replace(/\D/g, '').length >= 6;

  const pickCountry = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: [...COUNTRY_CODES.map(c => `${c.name} ${c.code}`), 'Cancel'], cancelButtonIndex: COUNTRY_CODES.length },
        i => i < COUNTRY_CODES.length && setCountryCode(COUNTRY_CODES[i].code),
      );
    } else {
      const i = COUNTRY_CODES.findIndex(c => c.code === countryCode);
      setCountryCode(COUNTRY_CODES[(i + 1) % COUNTRY_CODES.length].code);
    }
  };

  const submit = () => {
    if (!valid) return;
    signIn({ name: name.trim(), email: signUp.email || 'you@example.com', phone: `${countryCode} ${phone.trim()}` });
    finishAuth(`Welcome to Borp, ${name.trim().split(' ')[0]}!`, signUp.reset);
  };

  return (
    <AuthScreen nav="back" keyboard>
      <Heading title="We would love to know you" subtitle="Enter your profile details" />
      <View style={styles.fields}>
        <Field
          label="Name"
          labelGap={8}
          value={name}
          onChangeText={setName}
          autoFocus
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => phoneRef.current?.focus()}
          submitBehavior="submit"
        />
        <View style={styles.phoneGroup}>
          <Text style={[type.label, { color: colors.ink }]}>Phone Number</Text>
          <View style={styles.phoneRow}>
            <Pressable
              onPress={pickCountry}
              style={styles.cc}
              accessibilityRole="button"
              accessibilityLabel={`Country code ${countryCode}`}>
              <Text style={[type.input, { color: colors.ink }]}>{countryCode}</Text>
              <View style={styles.ccCaret}>
                <CaretDown />
              </View>
            </Pressable>
            <Field
              ref={phoneRef}
              containerStyle={styles.flex}
              accessibilityLabel="Phone number"
              value={phone}
              onChangeText={v => setPhone(v.replace(/[^\d\s-]/g, ''))}
              keyboardType="phone-pad"
              autoComplete="tel-national"
              textContentType="telephoneNumber"
            />
          </View>
        </View>
      </View>
      <View style={styles.spacer} />
      <Button label="Continue" disabled={!valid} onPress={submit} style={styles.cta} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fields: { gap: 13 },
  phoneGroup: { gap: 8 },
  phoneRow: { flexDirection: 'row', gap: 8 },
  cc: {
    width: 91,
    height: layout.fieldHeight,
    paddingLeft: 16.5,
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  ccCaret: { position: 'absolute', left: 57.5, top: 15.5 },
  spacer: { flex: 1 },
  cta: { marginBottom: 12 },
});
