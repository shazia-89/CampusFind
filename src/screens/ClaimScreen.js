import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import { hasErrors, validateClaim } from '../utils/validation';
import { showMessage } from '../utils/dialogs';
import FormField from '../components/FormField';
import AppButton from '../components/AppButton';
import ItemPhoto from '../components/ItemPhoto';
import StatusBadge from '../components/StatusBadge';
import { ErrorState } from '../components/StateViews';

// Builds the e-mail text. A pure function, so it is easy to test.
export function buildClaimEmail({ item, user, answer, message }) {
  const isLost = item.type === 'lost';
  const subject = `CampusFind: ${isLost ? 'I found your' : 'Claim for'} "${item.title}"`;
  const lines = [
    `Hi ${item.ownerName},`,
    '',
    message.trim(),
    '',
    item.verificationQuestion ? `Your question: ${item.verificationQuestion}` : null,
    item.verificationQuestion ? `My answer: ${answer.trim()}` : null,
    '',
    `${user.name} (${user.email}${user.phone ? `, ${user.phone}` : ''})`,
    'Sent from CampusFind',
  ].filter((line) => line !== null);
  return { subject, body: lines.join('\n') };
}

// Modal screen: "This is mine!" (claim a found item) or "I found this item" (contact the owner of a lost item).
export default function ClaimScreen({ route, navigation }) {
  const { itemId } = route.params;
  const { user } = useAuth();
  const { items } = useItems();
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const item = items.find((i) => i.id === itemId);
  const [form, setForm] = useState({ answer: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  if (!item) return <ErrorState message="Item not found." />;
  const isLost = item.type === 'lost';
  const requiresAnswer = Boolean(item.verificationQuestion);

  const setField = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSend = async () => {
    const found = validateClaim(form, { requiresAnswer });
    setErrors(found);
    if (hasErrors(found)) return;
    const { subject, body } = buildClaimEmail({ item, user, ...form });
    const url = `mailto:${item.ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    try {
      await Linking.openURL(url);
    } catch {
      showMessage('No e-mail app', `Please write to ${item.ownerEmail}`);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSent(true);
  };

  if (sent) {
    return (
      <View style={styles.done} testID="claim-sent">
        <View style={styles.doneIcon}>
          <Ionicons name="paper-plane" size={34} color={colors.found} />
        </View>
        <Text style={styles.doneTitle}>Message ready!</Text>
        <Text style={styles.doneText}>
          Your e-mail to {item.ownerName} is prepared. Meet in a public place on campus, for example the library desk.
        </Text>
        <AppButton title="Back to item" onPress={() => navigation.goBack()} style={styles.doneButton} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.summary}>
          <ItemPhoto uri={item.photoUri} category={item.category} type={item.type} style={styles.photo} iconSize={26} />
          <View style={styles.flex}>
            <StatusBadge type={item.type} status={item.status} />
            <Text style={styles.itemTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.muted}>Reported by {item.ownerName}</Text>
          </View>
        </View>

        {requiresAnswer ? (
          <View style={styles.question}>
            <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
            <View style={styles.flex}>
              <Text style={styles.questionLabel}>Secret question from the finder</Text>
              <Text style={styles.questionText}>{item.verificationQuestion}</Text>
            </View>
          </View>
        ) : null}
        {requiresAnswer ? (
          <FormField
            testID="claim-answer"
            label="Your answer"
            value={form.answer}
            onChangeText={setField('answer')}
            error={errors.answer}
            hint="Only the real owner should know this."
            maxLength={100}
          />
        ) : null}

        <FormField
          testID="claim-message"
          label="Message"
          value={form.message}
          onChangeText={setField('message')}
          error={errors.message}
          placeholder={
            isLost
              ? 'Where did you find it and where can they pick it up?'
              : 'Describe the item so they know it is yours'
          }
          maxLength={300}
          multiline
        />
        <AppButton testID="claim-send" title="Send message" icon="mail-outline" onPress={handleSend} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors) => ({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, width: '100%', maxWidth: 720, alignSelf: 'center' },
  summary: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  photo: { width: 64, height: 64, borderRadius: radius.md },
  itemTitle: { fontSize: font.title, fontWeight: '700', color: colors.text, marginTop: 4 },
  muted: { color: colors.textMuted, fontSize: font.small + 1 },
  question: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  questionLabel: { color: colors.textMuted, fontSize: font.small, fontWeight: '600', textTransform: 'uppercase' },
  questionText: { color: colors.text, fontSize: font.body + 1, fontWeight: '700', marginTop: 2 },
  done: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },
  doneIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.foundSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  doneTitle: { fontSize: font.heading, fontWeight: '800', color: colors.text },
  doneText: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 21, maxWidth: 360 },
  doneButton: { marginTop: spacing.xl, minWidth: 200 },
});
