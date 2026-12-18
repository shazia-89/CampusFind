import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, shadow, spacing } from '../theme/layout';
import { formatRelativeDay } from '../utils/date';
import { getCategory } from '../constants/categories';
import StatusBadge from './StatusBadge';
import ItemPhoto from './ItemPhoto';
import FavoriteButton from './FavoriteButton';

// One item in a list. Wrapped in React.memo: it re-renders only when its own props change,
// which keeps long FlatLists fast (Week 13 – performance).
function ItemCard({ item, isFavorite, onPress, onToggleFavorite, listMode = false }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);

  return (
    <Pressable
      testID={`item-card-${item.id}`}
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.type === 'lost' ? 'Lost' : 'Found'}: ${item.title}, ${item.location}`}
      style={({ pressed }) => [styles.card, listMode && styles.listCard, pressed && styles.pressed]}
    >
      <ItemPhoto
        uri={item.photoUri}
        category={item.category}
        type={item.type}
        style={[styles.photo, listMode && styles.listPhoto]}
        iconSize={30}
      />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <StatusBadge type={item.type} status={item.status} />
          <FavoriteButton
            testID={`favorite-${item.id}`}
            active={isFavorite}
            onToggle={() => onToggleFavorite(item.id)}
            size={20}
          />
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={14} color={colors.textMuted} />
          <Text style={styles.meta} numberOfLines={1}>
            {item.location}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={14} color={colors.textMuted} />
          <Text style={styles.meta}>
            {formatRelativeDay(item.date)} · {getCategory(item.category).label}
          </Text>
        </View>
        {item.description ? (
          <Text style={styles.meta} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export default memo(ItemCard);

const createStyles = (colors) => ({
  card: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 12,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow(colors.shadow),
    alignItems: 'stretch',
  },
  listCard: { flexDirection: 'row', alignItems: 'center' },
  listPhoto: { width: 110, height: 110 },
  pressed: { opacity: 0.9 },
  photo: { width: '100%', height: 176, borderRadius: radius.md },
  body: { flex: 1, gap: 7 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: font.body + 2, fontWeight: '700', color: colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: font.small + 1, color: colors.textMuted, flexShrink: 1 },
});
