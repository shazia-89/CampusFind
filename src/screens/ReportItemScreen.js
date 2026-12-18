import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useAppTheme } from '../context/ThemeContext';
import { useResponsiveColumns } from '../hooks/useResponsiveColumns';
import { useStyles } from '../theme/useStyles';
import { font, spacing } from '../theme/layout';
import { CATEGORIES } from '../constants/categories';
import { LOCATIONS } from '../constants/locations';
import { daysAgo, toDateString } from '../utils/date';
import { hasErrors, validateItem } from '../utils/validation';
import { friendlyMessage } from '../api/ApiError';
import { showMessage } from '../utils/dialogs';
import FormField from '../components/FormField';
import SegmentedControl from '../components/SegmentedControl';
import ChipGroup from '../components/ChipGroup';
import Chip from '../components/Chip';
import PhotoField from '../components/PhotoField';
import AppButton from '../components/AppButton';

const LOCATION_OPTIONS = LOCATIONS.map((name) => ({ id: name, label: name }));

export function emptyForm() {
  return {
    type: 'lost',
    brand: '',
    color: '',
    time: '',
    contactPreference: 'in-app',
    title: '',
    category: '',
    location: '',
    locationDetails: '',
    date: toDateString(),
    description: '',
    verificationQuestion: '',
    photoUri: null,
  };
}

function formFromItem(item) {
  return {
    type: item.type,
    brand: item.brand || '',
    color: item.color || '',
    time: item.time || '',
    contactPreference: item.contactPreference || 'in-app',
    title: item.title,
    category: item.category,
    location: item.location,
    locationDetails: item.locationDetails ?? '',
    date: item.date,
    description: item.description ?? '',
    verificationQuestion: item.verificationQuestion ?? '',
    photoUri: item.photoUri ?? null,
  };
}

// Used twice: as the "Report" tab (new item) and as the "Edit report" screen (route.params.itemId).
export default function ReportItemScreen({ navigation, route }) {
  const editId = route?.params?.itemId;
  const { user } = useAuth();
  const { items, addItem, updateItem } = useItems();
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const { isWide } = useResponsiveColumns();
  const editing = editId ? items.find((i) => i.id === editId) : null;

  const [form, setForm] = useState(() => (editing ? formFromItem(editing) : emptyForm()));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const scrollRef = useRef(null);

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const advance = () => {
    const found = validateItem(form);
    const keys =
      step === 0 ? ['type', 'title', 'category', 'description', 'verificationQuestion'] : ['location', 'date', 'time'];
    const relevant = Object.fromEntries(Object.entries(found).filter(([k]) => keys.includes(k)));
    setErrors(relevant);
    if (!hasErrors(relevant)) {
      setStep(step + 1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };
  const handleSubmit = async () => {
    const found = validateItem(form);
    setErrors(found);
    if (hasErrors(found)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setStep(found.location || found.date || found.time ? 1 : 0);
      scrollRef.current?.scrollTo({ y: 0, animated: true }); // show the first errors
      return;
    }
    setIsSaving(true);
    try {
      if (editing) {
        await updateItem(editing.id, {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          locationDetails: form.locationDetails.trim(),
          verificationQuestion: form.type === 'lost' ? '' : form.verificationQuestion.trim(),
        });
        navigation.goBack();
      } else {
        const created = await addItem(form, user);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setForm(emptyForm());
        setStep(0);
        navigation.navigate('ItemDetails', { itemId: created.id, title: created.title });
      }
    } catch (e) {
      showMessage('Could not save', friendlyMessage(e));
    } finally {
      setIsSaving(false);
    }
  };

  if (editId && (!editing || editing.ownerEmail !== user.email))
    return (
      <View style={{ padding: 20 }}>
        <Text style={styles.error}>You cannot edit this report.</Text>
      </View>
    );
  const isLost = form.type === 'lost';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.screen}
        contentContainerStyle={[styles.content, isWide && styles.wide]}
        keyboardShouldPersistTaps="handled"
        testID="report-form"
      >
        <View style={{ gap: 12, marginBottom: 20 }}>
          <Text style={styles.heading}>{['Describe the item', 'Where and when?', 'Photos & review'][step]}</Text>
          <Text style={styles.preview}>
            Step {step + 1} of 3 · {['Item information', 'Location and time', 'Final details'][step]}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={{
                  height: 6,
                  borderRadius: 3,
                  flex: 1,
                  backgroundColor: i <= step ? colors.primary : colors.surfaceAlt,
                }}
              />
            ))}
          </View>
        </View>
        {step === 0 ? (
          <View style={styles.panel}>
            <SegmentedControl
              testIDPrefix="form-type"
              value={form.type}
              onChange={(value) => setField('type', value)}
              options={[
                { id: 'lost', label: 'I lost something', color: colors.lost },
                { id: 'found', label: 'I found something', color: colors.found },
              ]}
            />
            <View style={styles.gap} />

            <FormField
              testID="title-input"
              label="What is it?"
              value={form.title}
              onChangeText={(v) => setField('title', v)}
              error={errors.title}
              placeholder={isLost ? 'e.g. Blue umbrella' : 'e.g. Set of keys'}
              maxLength={60}
            />

            <Text style={styles.label}>Category</Text>
            <ChipGroup
              options={CATEGORIES}
              value={form.category}
              onChange={(v) => setField('category', v)}
              scroll={false}
              testIDPrefix="form-category"
            />
            {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}
            <View style={styles.gap} />

            <FormField
              label="Brand (optional)"
              value={form.brand}
              onChangeText={(v) => setField('brand', v)}
              maxLength={40}
            />
            <FormField
              label="Color (optional)"
              value={form.color}
              onChangeText={(v) => setField('color', v)}
              maxLength={30}
            />
            <FormField
              testID="description-input"
              label="Description"
              value={form.description}
              onChangeText={(v) => setField('description', v)}
              error={errors.description}
              placeholder="Colour, brand, stickers, what is inside…"
              maxLength={500}
              multiline
            />

            {!isLost ? (
              <FormField
                testID="question-input"
                label="Secret question (optional)"
                value={form.verificationQuestion}
                onChangeText={(v) => setField('verificationQuestion', v)}
                error={errors.verificationQuestion}
                hint="Only the real owner can answer it, e.g. “What is the lock screen photo?”"
                maxLength={100}
              />
            ) : null}
          </View>
        ) : null}
        {step === 1 ? (
          <View style={styles.panel}>
            <Text style={styles.label}>{isLost ? 'Where did you lose it?' : 'Where did you find it?'}</Text>
            <ChipGroup
              options={LOCATION_OPTIONS}
              value={form.location}
              onChange={(v) => setField('location', v)}
              scroll={false}
              testIDPrefix="form-location"
            />
            {errors.location ? <Text style={styles.error}>{errors.location}</Text> : null}
            <View style={styles.gap} />

            <FormField
              label="Exact place (optional)"
              value={form.locationDetails}
              onChangeText={(v) => setField('locationDetails', v)}
              placeholder="e.g. 3rd floor, room 305"
              maxLength={80}
            />

            <Text style={styles.label}>When?</Text>
            <View style={styles.dateChips}>
              <Chip
                label="Today"
                selected={form.date === toDateString()}
                onPress={() => setField('date', toDateString())}
              />
              <Chip
                label="Yesterday"
                selected={form.date === daysAgo(1)}
                onPress={() => setField('date', daysAgo(1))}
              />
              <Chip
                label="2 days ago"
                selected={form.date === daysAgo(2)}
                onPress={() => setField('date', daysAgo(2))}
              />
            </View>
            <FormField
              testID="date-input"
              label="Date"
              value={form.date}
              onChangeText={(v) => setField('date', v)}
              error={errors.date}
              placeholder="YYYY-MM-DD"
              maxLength={10}
              showCounter={false}
              keyboardType="numbers-and-punctuation"
            />

            <FormField
              label="Time (optional)"
              value={form.time}
              onChangeText={(v) => setField('time', v)}
              placeholder="HH:MM"
              maxLength={5}
              error={errors.time}
            />
          </View>
        ) : null}
        {step === 2 ? (
          <View style={styles.panel}>
            <Text style={styles.label}>Review your report</Text>
            <Text style={styles.preview}>
              {form.title} · {form.type.toUpperCase()} · {form.location} · {form.date}
            </Text>
            <SegmentedControl
              value={form.contactPreference}
              onChange={(v) => setField('contactPreference', v)}
              options={[
                { id: 'in-app', label: 'In-app contact' },
                { id: 'email', label: 'Email contact' },
              ]}
            />
            <View style={styles.gap} />
            <PhotoField
              uri={form.photoUri}
              onChange={(uri) => setField('photoUri', uri)}
              category={form.category}
              type={form.type}
            />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
          {step > 0 ? (
            <AppButton
              title="Back"
              variant="secondary"
              icon="arrow-back"
              style={{ flex: 1 }}
              onPress={() => setStep(step - 1)}
            />
          ) : null}
          {step < 2 ? (
            <AppButton title="Continue" testID="next-step" icon="arrow-forward" style={{ flex: 1 }} onPress={advance} />
          ) : (
            <AppButton
              testID="submit-report"
              title={editing ? 'Save changes' : 'Publish report'}
              icon={editing ? 'save-outline' : 'send'}
              loading={isSaving}
              style={{ flex: 1 }}
              onPress={handleSubmit}
            />
          )}
        </View>
        {hasErrors(Object.fromEntries(Object.entries(errors).filter(([, v]) => v))) ? (
          <Text style={[styles.error, styles.center]}>Please fix the highlighted fields.</Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors) => ({
  flex: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl * 2 },
  wide: { maxWidth: 720, width: '100%', alignSelf: 'center' },
  heading: { fontSize: 30, fontWeight: '800', color: colors.text, letterSpacing: -0.6 },
  preview: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 18,
    gap: 4,
  },
  gap: { height: spacing.lg },
  label: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  error: { color: colors.danger, fontSize: font.small, marginTop: spacing.xs },
  center: { textAlign: 'center', marginTop: spacing.md },
  dateChips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
});
