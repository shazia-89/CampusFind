import { Pressable, Text, View } from 'react-native';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';

// iOS-style switch between 2-3 options, e.g. All / Lost / Found.
// options: [{ id, label, color? }]
export default function SegmentedControl({ options, value, onChange, testIDPrefix = 'segment' }) {
  const styles = useStyles(createStyles);
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.id === value;
        return (
          <Pressable
            key={option.id}
            testID={`${testIDPrefix}-${option.id}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.id)}
            style={[
              styles.segment,
              active && styles.active,
              active && option.color && { backgroundColor: option.color },
            ]}
          >
            <Text style={[styles.text, active && styles.activeText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors) => ({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 3,
  },
  segment: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.sm, alignItems: 'center' },
  active: { backgroundColor: colors.primary },
  text: { fontSize: font.body - 1, fontWeight: '600', color: colors.textMuted },
  activeText: { color: colors.primaryText },
});
