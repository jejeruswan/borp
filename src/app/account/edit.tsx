// Personal info (edit profile) — not in Figma yet. Same fields as sign-up's "We would love to know you" (src/app/profile.tsx)
// plus a photo. Email is read-only: it's how BORP knows whose surveys are whose.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { ProfileAvatar, SubScreen } from '@/components/account/parts';
import { pickPhoto } from '@/components/survey/media';
import { Icon } from '@/components/trails/icons';
import { Button, Field } from '@/components/ui';
import { useAccount } from '@/state/account';
import { colors } from '@/theme';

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
    <SubScreen title="Personal info" cta={<Button label="Save" disabled={!changed || !valid} onPress={save} style={styles.cta} />}>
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
          label="Name"
          labelGap={8}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          error={valid ? undefined : 'Add your name so BORP knows who surveyed.'}
        />
        <Field
          label="Phone number"
          labelGap={8}
          value={phone}
          onChangeText={v => setPhone(v.replace(/[^\d\s+()-]/g, ''))}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <View style={styles.readonly}>
          <Field label="Email" labelGap={8} readOnly value={user.email} />
          <Text style={styles.hint}>To change your email, contact BORP.</Text>
        </View>
      </View>
    </SubScreen>
  );
}

const AVATAR = 112;
const BADGE = 36;

const styles = StyleSheet.create({
  cta: { height: 56, borderRadius: 28 },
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
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  remove: { fontSize: 15, fontWeight: '500', color: colors.secondary },
  fields: { gap: 20 },
  readonly: { gap: 6 },
  hint: { fontSize: 13, color: colors.tertiary },
});
