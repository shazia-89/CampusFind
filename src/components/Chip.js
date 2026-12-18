import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';

// A small selectable "pill". Used for categories, places and filters.
export default function Chip({ label, icon, selected = false, onPress, testID }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.selected]}
    >
      {icon ? <Ionicons name={icon} size={15} color={selected ? colors.primaryText : colors.textMuted} /> : null}
      <Text style={[styles.text, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors) => ({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: font.small + 1, color: colors.text, fontWeight: '500' },
  selectedText: { color: colors.primaryText },
});
