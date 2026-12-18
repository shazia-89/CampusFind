import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStyles } from '../theme/useStyles';
import { font, spacing } from '../theme/layout';
import { useAppTheme } from '../context/ThemeContext';

const LABELS = {
  open: { title: 'Reported', icon: 'flag' },
  resolved: { title: 'Returned to owner', icon: 'checkmark' },
};

function formatDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Vertical timeline of status changes, e.g. Reported -> Returned -> Reopened.
export default function StatusTimeline({ history = [] }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  if (!history.length) return null;

  return (
    <View testID="status-timeline">
      {history.map((step, index) => {
        const isLast = index === history.length - 1;
        const reopened = step.status === 'open' && index > 0;
        const info = reopened ? { title: 'Reopened', icon: 'refresh' } : (LABELS[step.status] ?? LABELS.open);
        const color = step.status === 'resolved' ? colors.found : colors.primary;
        return (
          <View key={`${step.at}-${index}`} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: color }]}>
                <Ionicons name={info.icon} size={12} color="#FFFFFF" />
              </View>
              {!isLast ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.body}>
              <Text style={styles.title}>{info.title}</Text>
              <Text style={styles.date}>{formatDateTime(step.at)}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const createStyles = (colors) => ({
  row: { flexDirection: 'row', gap: spacing.md },
  rail: { alignItems: 'center', width: 24 },
  dot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2, minHeight: 18 },
  body: { flex: 1, paddingBottom: spacing.lg },
  title: { fontSize: font.body, fontWeight: '700', color: colors.text },
  date: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
});
