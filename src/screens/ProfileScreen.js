import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import { configureMockServer, getMockServerSettings, resetMockDatabase } from '../api/mockTransport';
import { isUsingDemoServer } from '../api/itemsApi';
import { removeKeys } from '../storage/storage';
import { STORAGE_KEYS } from '../constants/config';
import { useRecovery } from '../context/RecoveryContext';
import { validateSignIn } from '../utils/validation';
import { usePhotoPicker } from '../hooks/usePhotoPicker';
import FormField from '../components/FormField';
import { confirmAction } from '../utils/dialogs';
import SegmentedControl from '../components/SegmentedControl';
import AppButton from '../components/AppButton';

// Profile + settings: stats, theme, developer options, sign out.
export default function ProfileScreen({ navigation }) {
  const { user, signOut, updateProfile } = useAuth();
  const recovery = useRecovery();
  const { pickFromLibrary, isPicking } = usePhotoPicker();
  const [editing, setEditing] = useState(false),
    [name, setName] = useState(user.name),
    [phone, setPhone] = useState(user.phone || ''),
    [profileErrors, setProfileErrors] = useState({});
  const { items, favorites, fetchItems, clearLocalState } = useItems();
  const { colors, preference, setPreference } = useAppTheme();
  const styles = useStyles(createStyles);
  const [simulateErrors, setSimulateErrors] = useState(getMockServerSettings().failureRate > 0);

  const stats = useMemo(() => {
    const mine = items.filter((i) => i.ownerEmail === user.email);
    return {
      reported: mine.length,
      returned: mine.filter((i) => i.status === 'resolved').length,
      saved: favorites.length,
    };
  }, [items, favorites, user.email]);

  const toggleErrors = (value) => {
    setSimulateErrors(value);
    configureMockServer({ failureRate: value ? 0.5 : 0 });
  };

  const resetDemo = () => {
    confirmAction({
      title: 'Reset demo data?',
      message: 'All reports go back to the original demo items.',
      confirmText: 'Reset',
      onConfirm: async () => {
        await resetMockDatabase();
        recovery.send({ type: 'reset' });
        await removeKeys([STORAGE_KEYS.ITEMS_CACHE, STORAGE_KEYS.FAVORITES]);
        clearLocalState();
        fetchItems();
      },
    });
  };

  const handleSignOut = () => {
    confirmAction({
      title: 'Sign out?',
      message: 'Your reports stay on the server.',
      confirmText: 'Sign out',
      onConfirm: signOut,
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          {user.photoUri ? (
            <Image source={{ uri: user.photoUri }} style={{ width: 72, height: 72, borderRadius: 36 }} />
          ) : (
            <Text style={styles.avatarText}>{user.name.slice(0, 1).toUpperCase()}</Text>
          )}
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.email}>AlmaU · {user.role === 'admin' ? 'Demo moderator' : 'Student'}</Text>
        <AppButton
          variant="ghost"
          title="Change photo"
          icon="camera-outline"
          loading={isPicking}
          onPress={async () => {
            const uri = await pickFromLibrary();
            if (uri) await updateProfile({ photoUri: uri });
          }}
        />
        {user.phone ? <Text style={styles.email}>{user.phone}</Text> : null}
      </View>

      <View style={styles.statsRow}>
        <Stat label="Reported" value={stats.reported} styles={styles} />
        <Stat label="Returned" value={stats.returned} styles={styles} />
        <Stat label="Saved" value={stats.saved} styles={styles} />
      </View>

      <Text style={styles.section}>Account</Text>
      <AppButton
        title={editing ? 'Cancel editing' : 'Edit profile'}
        variant="secondary"
        icon="create-outline"
        onPress={() => setEditing(!editing)}
      />
      {editing ? (
        <View style={{ marginTop: 12 }}>
          <FormField label="Name" value={name} onChangeText={setName} error={profileErrors.name} />
          <FormField label="Phone (optional)" value={phone} onChangeText={setPhone} error={profileErrors.phone} />
          <AppButton
            title="Save profile"
            onPress={() => {
              const e = validateSignIn({ name, phone, email: user.email });
              setProfileErrors(e);
              if (!Object.keys(e).length) {
                updateProfile({ name: name.trim(), phone: phone.trim() });
                setEditing(false);
              }
            }}
          />
        </View>
      ) : null}
      <AppButton
        title="Activity, messages & claims"
        icon="notifications-outline"
        variant="secondary"
        style={styles.button}
        onPress={() => navigation.navigate('Activity')}
      />
      <Text style={styles.section}>Appearance</Text>
      <SegmentedControl
        testIDPrefix="theme"
        value={preference}
        onChange={setPreference}
        options={[
          { id: 'system', label: 'System' },
          { id: 'light', label: 'Light' },
          { id: 'dark', label: 'Dark' },
        ]}
      />

      {isUsingDemoServer ? (
        <>
          <Text style={styles.section}>Developer options</Text>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>Simulate bad connection</Text>
              <Text style={styles.rowHint}>Half of the requests fail. Use it to show error states in the demo.</Text>
            </View>
            <Switch
              value={simulateErrors}
              onValueChange={toggleErrors}
              trackColor={{ true: colors.primary }}
              accessibilityLabel="Simulate bad connection"
            />
          </View>
          <AppButton
            title="Reset demo data"
            icon="refresh"
            variant="secondary"
            onPress={resetDemo}
            style={styles.button}
          />
        </>
      ) : null}

      <Text style={styles.section}>More</Text>
      <Pressable style={styles.row} onPress={() => navigation.navigate('About')} accessibilityRole="button">
        <Ionicons name="information-circle-outline" size={22} color={colors.primary} />
        <Text style={[styles.rowTitle, styles.flex]}>About CampusFind</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>

      <AppButton
        title="Sign out"
        icon="log-out-outline"
        variant="danger"
        onPress={handleSignOut}
        style={styles.button}
      />
    </ScrollView>
  );
}

function Stat({ label, value, styles }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, width: '100%', maxWidth: 720, alignSelf: 'center' },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { color: colors.primaryText, fontSize: 30, fontWeight: '800' },
  name: { fontSize: font.title + 2, fontWeight: '800', color: colors.text },
  email: { color: colors.textMuted, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontSize: font.heading, fontWeight: '800', color: colors.primary },
  statLabel: { color: colors.textMuted, fontSize: font.small + 1 },
  section: {
    fontSize: font.small + 1,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  flex: { flex: 1 },
  rowTitle: { fontSize: font.body, fontWeight: '600', color: colors.text },
  rowHint: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  button: { marginTop: spacing.md },
});
