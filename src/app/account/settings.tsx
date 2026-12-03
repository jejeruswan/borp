// Settings — not in Figma yet. Quiet captions over hairline rows, no cards, like an iOS settings page:
// words only, no glyph per row (none told you more than its words, and two of them were the same arrow).
// One line of help only where a first-timer would guess wrong; the rest is in VoiceOver hints. Rows with
// nothing to show ("Offline trails · None", "Waiting to send · Nothing") are hidden, and the email lives in
// Personal info. No group of one row under a caption that repeats it: the saved trails sit under the switch
// that saves them (their size alone: a bare "1 ·" before it read oddly, so the count is in the hint), what's waiting under the upload switch, and
// Volunteer with BORP with Surveying. Groups sit 24 apart, about 40 of white between a group's last row and
// the next caption.
// Everything here is local to the prototype: switches remember their state until the app reloads.
import { Alert, Linking, Platform, StyleSheet, Text } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';

import { Group, Row, SubScreen, SwitchRow } from '@/components/account/parts';
import { Section } from '@/components/list';
import { Segmented } from '@/components/trails/segmented';
import { comingSoon } from '@/components/trails/parts';
import { DEMO_ACCOUNTS } from '@/data/accounts';
import { OFFLINE_PACK_MB } from '@/data/survey';
import { useAccount } from '@/state/account';
import { useBorp } from '@/state/borp';
import { useSurvey } from '@/state/survey';
import { colors } from '@/theme';

const UNITS = [
  { key: 'in' as const, label: 'Inches' },
  { key: 'cm' as const, label: 'Centimeters' },
];

function confirm(title: string, message: string, action: string, onConfirm: () => void) {
  if (Platform.OS === 'web') return onConfirm();
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function SettingsScreen() {
  const { user, settings, setSetting, signOut, signIn } = useAccount();
  const { me, isAdmin } = useBorp();
  // Prototype: hop between the volunteer and BORP's coordinator to show both sides
  const other = DEMO_ACCOUNTS.find(a => a.email !== user.email) ?? DEMO_ACCOUNTS[0];
  const switchAccount = () => {
    signIn({ name: other.name, email: other.email, photo: other.photo, since: 'Apr 2025' });
    if (router.canDismiss()) router.dismissAll();
    router.replace('/trails');
  };
  const { session, submissions, offlineCount, clearOffline } = useSurvey();
  const waiting = submissions.filter(s => s.status === 'waiting').length;

  const leave = () => {
    signOut();
    router.dismissAll();
    router.replace('/');
  };
  const confirmSignOut = () =>
    confirm(
      'Sign out?',
      session || waiting
        ? 'You have a survey that hasn’t been sent yet. It stays on this phone and sends when you sign back in.'
        : 'You can sign back in any time with your email.',
      'Sign out',
      leave,
    );
  const confirmDelete = () =>
    confirm(
      'Delete your account?',
      'Your profile is removed. Surveys BORP has already published stay on Access California without your name.',
      'Delete account',
      leave,
    );

  return (
    <SubScreen title="Settings" gap={24}>
      <Group title="Account">
        <Row label="Personal info" onPress={() => router.push('/account/edit')} accessibilityHint="Your name, email and phone" />
        <Row label="Change password" onPress={() => comingSoon('Changing your password')} />
      </Group>

      <Section title="Measure in" gap={12}>
        <Segmented options={UNITS} value={settings.units} onChange={v => setSetting('units', v)} accessibilityLabel="Measurement units" />
      </Section>

      <Group title="Surveying">
        <SwitchRow
          label="Save nearby trails for offline"
          detail="Within 10 mi, on Wi-Fi"
          value={settings.autoOffline}
          onChange={v => setSetting('autoOffline', v)}
        />
        {offlineCount ? (
          <Row
            label="Offline trails"
            value={`${offlineCount * OFFLINE_PACK_MB} MB`}
            onPress={() =>
              confirm('Remove offline trails?', 'You can save them again from any trail before you go.', 'Remove', () => {
                clearOffline();
              })
            }
            accessibilityHint={`${offlineCount} ${offlineCount === 1 ? 'trail' : 'trails'} saved. Removes their maps from this phone`}
          />
        ) : null}
        <SwitchRow
          label="Upload media on Wi-Fi only"
          detail="Surveys still send right away"
          value={settings.wifiOnly}
          onChange={v => setSetting('wifiOnly', v)}
        />
        {waiting ? <Row label="Waiting to send" value={`${waiting} ${waiting === 1 ? 'survey' : 'surveys'}`} /> : null}
        <Row
          label="How surveys work"
          // The primer only needs a trail id to continue into a survey; review=1 just closes it
          onPress={() => router.push({ pathname: '/survey/[id]/primer', params: { id: 'guide', review: '1' } })}
        />
        {/* BORP's own volunteers get trails assigned; BORP's admins are already in */}
        {!isAdmin ? (
          <Row
            label="Volunteer with BORP"
            value={me.affiliation === 'borp' ? 'Yes' : me.request ? 'Requested' : undefined}
            onPress={() => router.push('/account/join')}
          />
        ) : null}
      </Group>

      <Group title="Notifications">
        <SwitchRow label="When BORP reviews my survey" value={settings.notifyReview} onChange={v => setSetting('notifyReview', v)} />
        <SwitchRow
          label="Trails near me that need a survey"
          detail="At most once a week"
          value={settings.notifyNearby}
          onChange={v => setSetting('notifyNearby', v)}
        />
      </Group>

      <Group title="Privacy">
        <SwitchRow
          label="Show my name on published surveys"
          detail={settings.showName ? `Shown as “${user.name.split(' ')[0]}”` : 'Shown as “Volunteer”'}
          value={settings.showName}
          onChange={v => setSetting('showName', v)}
        />
        <Row label="Location access" onPress={() => Linking.openSettings()} accessibilityHint="Opens your phone’s Settings" />
      </Group>

      <Group title="Help">
        <Row label="Contact BORP" onPress={() => comingSoon('Contacting BORP')} />
        <Row label="Report a problem with the app" onPress={() => comingSoon('Reporting a problem')} />
        <Row label="Privacy policy" onPress={() => comingSoon('The privacy policy')} />
      </Group>

      <Group>
        <Row label="Sign out" destructive onPress={confirmSignOut} />
        <Row label="Delete account" destructive onPress={confirmDelete} />
      </Group>

      <Group title="Prototype">
        <Row label={`Switch to ${other.name.split(' ')[0]}`} detail={other.email === 'bonnie@borp.org' ? 'BORP’s side: review, trails, volunteers' : 'A volunteer’s side'} onPress={switchAccount} />
      </Group>

      <Text style={styles.version}>
        Version {Constants.expoConfig?.version ?? '1.0.0'} · prototype, nothing leaves this phone
      </Text>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  version: { fontSize: 13, lineHeight: 18, color: colors.tertiary },
});
