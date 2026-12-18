import { Text, View } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { font, radius, spacing } from '../theme/layout';

// Colored pill with a dot: LOST (red), FOUND (green) or RETURNED (grey).
export default function StatusBadge({ type, status }) {
  const { colors } = useAppTheme();
  let label = type === 'lost' ? 'LOST' : 'FOUND';
  let fg = type === 'lost' ? colors.lost : colors.found;
  let bg = type === 'lost' ? colors.lostSoft : colors.foundSoft;
  if (status === 'resolved') {
    label = 'RETURNED';
    fg = colors.resolved;
    bg = colors.resolvedSoft;
  }
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: bg,
        paddingHorizontal: spacing.sm,
        paddingVertical: 3,
        borderRadius: radius.pill,
        alignSelf: 'flex-start',
      }}
    >
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: fg }} />
      <Text style={{ color: fg, fontSize: font.small - 1, fontWeight: '800', letterSpacing: 0.6 }}>{label}</Text>
    </View>
  );
}
