import { ActivityIndicator, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import AppButton from './AppButton';

// The three "special" states every data screen needs: loading, error and empty.

export function LoadingState({ message = 'Loading…' }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  return (
    <View style={styles.center} testID="loading-state">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  return (
    <View style={styles.center} testID="error-state">
      <View style={[styles.iconCircle, { backgroundColor: colors.lostSoft }]}>
        <Ionicons name="cloud-offline-outline" size={34} color={colors.lost} />
      </View>
      <Text style={styles.title}>Oops, something went wrong</Text>
      <Text style={styles.text}>{message}</Text>
      {onRetry ? <AppButton title="Try again" icon="refresh" onPress={onRetry} style={styles.button} /> : null}
    </View>
  );
}

export function EmptyState({ icon = 'search-outline', title, message, actionTitle, onAction }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  return (
    <View style={styles.center} testID="empty-state">
      <View style={[styles.iconCircle, { backgroundColor: colors.surfaceAlt }]}>
        <Ionicons name={icon} size={34} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.text}>{message}</Text> : null}
      {actionTitle ? (
        <AppButton title={actionTitle} variant="secondary" onPress={onAction} style={styles.button} />
      ) : null}
    </View>
  );
}

export function Banner({ icon = 'information-circle-outline', message, tone = 'warning' }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const fg = tone === 'warning' ? colors.warning : colors.primary;
  const bg = tone === 'warning' ? colors.warningSoft : colors.surfaceAlt;
  return (
    <View style={[styles.banner, { backgroundColor: bg }]} testID="banner">
      <Ionicons name={icon} size={18} color={fg} />
      <Text style={[styles.bannerText, { color: fg }]}>{message}</Text>
    </View>
  );
}

const createStyles = (colors) => ({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.sm },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: { fontSize: font.title, fontWeight: '700', color: colors.text, textAlign: 'center' },
  text: { fontSize: font.body, color: colors.textMuted, textAlign: 'center', lineHeight: 21 },
  button: { marginTop: spacing.md, minWidth: 160 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  bannerText: { flex: 1, fontSize: font.small + 1, fontWeight: '500' },
});
