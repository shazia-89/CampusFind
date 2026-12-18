import { ScrollView, View, StyleSheet } from 'react-native';
import Chip from './Chip';
import { spacing } from '../theme/layout';

// A row (scrollable) or a wrapping grid of chips where one option is selected.
// options: [{ id, label, icon? }]
export default function ChipGroup({ options, value, onChange, scroll = true, testIDPrefix = 'chip' }) {
  const chips = options.map((option) => (
    <Chip
      key={option.id}
      testID={`${testIDPrefix}-${option.id}`}
      label={option.label}
      icon={option.icon}
      selected={value === option.id}
      onPress={() => onChange(option.id)}
    />
  ));
  if (!scroll) return <View style={styles.wrap}>{chips}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
