import { Text, TextInput, View } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';

// Label + text input + error message. Shows a character counter when maxLength is set.
export default function FormField({
  label,
  error,
  hint,
  value,
  maxLength,
  showCounter = true,
  multiline,
  testID,
  ...inputProps
}) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {maxLength && showCounter ? (
          <Text style={styles.counter}>
            {(value ?? '').length}/{maxLength}
          </Text>
        ) : null}
      </View>
      <TextInput
        testID={testID}
        value={value}
        maxLength={maxLength}
        multiline={multiline}
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, multiline && styles.multiline, error && styles.inputError]}
        {...inputProps}
      />
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const createStyles = (colors) => ({
  wrapper: { marginBottom: spacing.lg },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  label: { fontSize: font.body, fontWeight: '600', color: colors.text },
  counter: { fontSize: font.small, color: colors.textMuted },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: font.body,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  error: { marginTop: spacing.xs, color: colors.danger, fontSize: font.small },
  hint: { marginTop: spacing.xs, color: colors.textMuted, fontSize: font.small },
});
