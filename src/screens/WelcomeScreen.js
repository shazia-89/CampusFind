import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import { hasErrors, validateSignIn } from '../utils/validation';
import SegmentedControl from '../components/SegmentedControl';
import FormField from '../components/FormField';
import AppButton from '../components/AppButton';
import FadeInView from '../components/FadeInView';

// First screen: the student enters name + university e-mail (saved with AsyncStorage).
export default function WelcomeScreen() {
  const { signIn, register, login } = useAuth();
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [mode, setMode] = useState('register'),
    [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const update = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async () => {
    const found = validateSignIn(mode === 'register' ? form : { ...form, name: 'Demo Student', phone: '' });
    if (form.password.length < 8 || form.password.length > 72)
      found.password = 'Use 8–72 characters for your demo password.';
    setErrors(found);
    if (hasErrors(found)) return;
    setIsSaving(true);
    try {
      if (mode === 'register') await register(form);
      else await login(form.email, form.password);
    } catch (e) {
      setErrors({ ...found, server: e.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <FadeInView style={styles.hero}>
            <View style={styles.logo}>
              <Ionicons name="search" size={40} color={colors.primaryText} />
            </View>
            <Text style={styles.appName}>CampusFind</Text>
            <Text style={styles.tagline}>
              Lost something on campus? Found something?{'\n'}Let&apos;s get it back to its owner.
            </Text>
          </FadeInView>

          <View style={styles.card}>
            <Text style={{ fontWeight: '800', fontSize: 22, color: colors.text, marginBottom: 8 }}>
              Welcome to CampusFind
            </Text>
            <Text style={{ color: colors.textMuted, lineHeight: 20, marginBottom: 20 }}>
              Local classroom accounts only. Use a fictional email and demo password; this is not secure university
              authentication.
            </Text>
            <SegmentedControl
              value={mode}
              onChange={(v) => {
                setMode(v);
                setErrors({});
              }}
              options={[
                { id: 'register', label: 'Create account' },
                { id: 'login', label: 'Sign in' },
              ]}
            />
            <View style={{ height: 16 }} />
            {mode === 'register' ? (
              <FormField
                label="Your name"
                testID="name-input"
                value={form.name}
                onChangeText={update('name')}
                error={errors.name}
                placeholder="e.g. Dias Karimov"
                autoCapitalize="words"
                maxLength={40}
              />
            ) : null}
            <FormField
              label="University e-mail"
              testID="email-input"
              value={form.email}
              onChangeText={update('email')}
              error={errors.email}
              placeholder="name@almau.edu.kz"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {mode === 'register' ? (
              <FormField
                label="Phone (optional)"
                testID="phone-input"
                value={form.phone}
                onChangeText={update('phone')}
                error={errors.phone}
                hint="Shown only to people who contact you about an item."
                placeholder="+7 700 000 00 00"
                keyboardType="phone-pad"
              />
            ) : null}
            <FormField
              label="Demo password"
              testID="password-input"
              secureTextEntry={!visible}
              value={form.password}
              onChangeText={update('password')}
              error={errors.password}
              autoCapitalize="none"
              maxLength={72}
            />
            <AppButton
              title={visible ? 'Hide password' : 'Show password'}
              variant="ghost"
              icon={visible ? 'eye-off-outline' : 'eye-outline'}
              onPress={() => setVisible(!visible)}
            />
            {errors.server ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{errors.server}</Text> : null}
            <AppButton
              title={mode === 'register' ? 'Create local account' : 'Sign in'}
              icon="arrow-forward"
              testID="sign-in-button"
              loading={isSaving}
              onPress={handleSubmit}
            />
          </View>
          <View style={{ marginTop: 16, gap: 8 }}>
            <Text style={{ color: colors.textMuted, fontWeight: '700' }}>Quick demo profiles</Text>
            <AppButton
              title="Demo student"
              icon="person-outline"
              variant="secondary"
              onPress={() => signIn({ name: 'Demo Student', email: 'student.demo@almau.edu.kz' })}
            />
            <AppButton
              title="Demo finder"
              icon="search-outline"
              variant="secondary"
              onPress={() => signIn({ name: 'Demo Finder', email: 'finder.demo@almau.edu.kz' })}
            />
            <AppButton
              title="Demo moderator"
              icon="shield-outline"
              variant="secondary"
              onPress={() =>
                signIn({ name: 'Demo Moderator', email: 'moderator.demo@almau.edu.kz', demoRole: 'admin' })
              }
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => ({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    width: '100%',
    maxWidth: 570,
    alignSelf: 'center',
  },
  hero: { alignItems: 'center', marginBottom: spacing.xl },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appName: { fontSize: font.hero, fontWeight: '800', color: colors.text },
  tagline: { fontSize: font.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
