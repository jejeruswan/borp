// Personal info (edit profile) — not in Figma yet. Same fields as sign-up's "We would love to know you" (src/app/profile.tsx)
// plus a photo. Grey filled fields under a grey 15 line, like How you go (the outlined box is the auth screens').
// Email is read-only (it's how BORP knows whose surveys are whose), so it's plain text, not a greyed box;
// how to change it goes to VoiceOver.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { ProfileAvatar, SubScreen } from '@/components/account/parts';
import { pickPhoto } from '@/components/survey/media';
import { Icon } from '@/components/trails/icons';
import { Button, Field } from '@/components/ui';
import { useAccount } from '@/state/account';
import { colors, shadow } from '@/theme';

export default function EditProfileScreen() {
  const { user, updateUser } = useAccount();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [photo, setPhoto] = useState(user.photo);

  const changed = name.trim() !== user.name || phone.trim() !== (user.phone ?? '') || photo !== user.photo;
  const valid = name.trim().length > 0;

  const save = () => {
    updateUser({ name: name.trim(), phone: phone.trim() || undefined, photo });
    router.back();
  };
  const choosePhoto = async () => {
    const uri = await pickPhoto();
    if (uri) setPhoto(uri);
  };

  return (
    <SubScreen title="Personal info" cta={<Button label="Save" size="large" disabled={!changed || !valid} onPress={save} />}>
      {/* The photo is the button, with a camera badge, like a contact card */}
      <View style={styles.photoBlock}>
        <Pressable
          onPress={choosePhoto}
          accessibilityRole="button"
          accessibilityLabel={photo ? 'Change photo' : 'Add a photo'}
          style={({ pressed }) => pressed && styles.pressed}>
          <ProfileAvatar user={{ name: name || user.name, photo }} size={AVATAR} />
          <View style={styles.badge}>
            <Icon name="camera" size={18} color={colors.ink} strokeWidth={1.9} />
          </View>
        </Pressable>
        {photo ? (
          <Pressable onPress={() => setPhoto(undefined)} hitSlop={12} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
            <Text style={styles.remove}>Remove photo</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.fields}>
        <Field
          variant="filled"
          label="Name"
          labelGap={12}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          error={valid ? undefined : 'Add your name so BORP knows who surveyed.'}
        />
        <Field
          variant="filled"
          label="Phone number"
          labelGap={12}
          value={phone}
          onChangeText={v => setPhone(v.replace(/[^\d\s+()-]/g, ''))}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <View style={styles.readonly} accessible accessibilityLabel={`Email, ${user.email}`} accessibilityHint="To change your email, contact BORP">
          <Text style={styles.label}>Email</Text>
          <Text style={styles.email} numberOfLines={1}>
            {user.email}
          </Text>
        </View>
      </View>
    </SubScreen>
  );
}

const AVATAR = 112;
const BADGE = 36;

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  photoBlock: { alignItems: 'center', gap: 14 },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.raised,
  },
  remove: { fontSize: 15, fontWeight: '500', color: colors.secondary },
  fields: { gap: 24 },
  // The same 15 grey line as the fields' labels, then the address as the fields' text, with no box
  readonly: { gap: 12 },
  label: { fontSize: 15, color: colors.secondary },
  email: { fontSize: 15, color: colors.ink },
});
