import { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LOCATIONS } from '../constants/locations';
import { useItems } from '../context/ItemsContext';
import { useAppTheme } from '../context/ThemeContext';
import { useItemFilters } from '../hooks/useItemFilters';
import { useStyles } from '../theme/useStyles';
import { font, radius, shadow, spacing } from '../theme/layout';
import { CATEGORIES } from '../constants/categories';
import { countByStatus } from '../utils/filterItems';
import SearchBar from '../components/SearchBar';
import SegmentedControl from '../components/SegmentedControl';
import ChipGroup from '../components/ChipGroup';
import ItemList from '../components/ItemList';
import { Banner, EmptyState, ErrorState, LoadingState } from '../components/StateViews';

const CATEGORY_OPTIONS = [{ id: 'all', label: 'All', icon: 'apps-outline' }, ...CATEGORIES];

// Home tab: search + filters + list of all lost and found items.
export default function BrowseScreen({ navigation }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const { items, status, error, isRefreshing, refresh, fetchItems } = useItems();
  const filters = useItemFilters(items);
  const [listMode, setListMode] = useState(false);
  const counts = useMemo(() => countByStatus(items), [items]);
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const openItem = useCallback(
    (item) => navigation.navigate('ItemDetails', { itemId: item.id, title: item.title }),
    [navigation],
  );

  if (status === 'loading' || (status === 'idle' && items.length === 0))
    return <LoadingState message="Loading campus items…" />;
  if (status === 'error') return <ErrorState message={error} onRetry={() => fetchItems()} />;

  const header = (
    <View style={styles.header}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.lg }]}>
        <View style={styles.heroTop}>
          <View style={styles.flex}>
            <Text style={styles.hello}>Explore campus reports</Text>
          </View>
          <Pressable
            style={styles.reportButton}
            onPress={() => navigation.navigate('Report')}
            accessibilityRole="button"
            accessibilityLabel="Report an item"
          >
            <Ionicons name="add" size={24} color={colors.primary} />
          </Pressable>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <View style={[styles.dot, { backgroundColor: '#FBBF24' }]} />
            <Text style={styles.statText}>
              {counts.open} active {counts.open === 1 ? 'report' : 'reports'}
            </Text>
          </View>
          <View style={styles.statPill}>
            <View style={[styles.dot, { backgroundColor: '#34D399' }]} />
            <Text style={styles.statText}>{counts.resolved} returned to owners</Text>
          </View>
        </View>
        <View style={styles.searchWrap}>
          <SearchBar value={filters.query} onChangeText={filters.setQuery} />
        </View>
      </View>

      <View style={[styles.padded, styles.filters]}>
        <SegmentedControl
          testIDPrefix="type"
          value={filters.type}
          onChange={filters.setType}
          options={[
            { id: 'all', label: 'All' },
            { id: 'lost', label: 'Lost', color: colors.lost },
            { id: 'found', label: 'Found', color: colors.found },
          ]}
        />
      </View>
      <ChipGroup
        options={CATEGORY_OPTIONS}
        value={filters.category}
        onChange={filters.setCategory}
        testIDPrefix="category"
      />
      <View style={[styles.padded, { gap: 9, marginTop: 12 }]}>
        <Text style={styles.results}>Campus location</Text>
        <ChipGroup
          options={[{ id: 'all', label: 'All locations' }, ...LOCATIONS.map((l) => ({ id: l, label: l }))]}
          value={filters.location}
          onChange={filters.setLocation}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <ChipGroup
            options={[
              { id: 'all', label: 'Any date' },
              { id: '7days', label: 'Last 7 days' },
              { id: '30days', label: 'Last 30 days' },
            ]}
            value={filters.dateFilter}
            onChange={filters.setDateFilter}
          />
          <Pressable onPress={() => setListMode(!listMode)} accessibilityRole="button">
            <Text style={styles.toggle}>{listMode ? 'Grid view' : 'List view'}</Text>
          </Pressable>
          <Pressable onPress={filters.resetFilters} accessibilityRole="button">
            <Text style={styles.toggle}>Clear filters</Text>
          </Pressable>
        </View>
      </View>
      <View style={[styles.padded, styles.resultsRow]}>
        <Text style={styles.results} testID="results-count">
          {filters.results.length} {filters.results.length === 1 ? 'result' : 'results'}
        </Text>
        <Pressable
          testID="sort-button"
          onPress={filters.nextSort}
          accessibilityRole="button"
          accessibilityLabel={`Sort: ${filters.sortLabel}`}
          hitSlop={8}
          style={styles.sortButton}
        >
          <Ionicons name="swap-vertical" size={14} color={colors.primary} />
          <Text style={styles.toggle}>{filters.sortLabel}</Text>
        </Pressable>
        <Pressable
          onPress={() => filters.setShowResolved(!filters.showResolved)}
          accessibilityRole="switch"
          accessibilityState={{ checked: filters.showResolved }}
          hitSlop={8}
        >
          <Text style={styles.toggle}>{filters.showResolved ? 'Hide returned' : 'Show returned'}</Text>
        </Pressable>
      </View>
      {error ? (
        <Banner icon="cloud-offline-outline" message={`${error} Showing saved data — pull down to retry.`} />
      ) : null}
    </View>
  );

  return (
    <View style={styles.safe}>
      {isFocused ? <StatusBar style="light" /> : null}
      <ItemList
        testID="browse-list"
        listMode={listMode}
        items={filters.results}
        onPressItem={openItem}
        refreshing={isRefreshing}
        onRefresh={refresh}
        ListHeaderComponent={header}
        ListEmptyComponent={
          filters.isFiltered ? (
            <EmptyState
              title="Nothing matches"
              message="Try another word or clear the filters."
              actionTitle="Clear filters"
              onAction={filters.resetFilters}
            />
          ) : (
            <EmptyState
              icon="happy-outline"
              title="No reports yet"
              message="Be the first to report a lost or found item."
              actionTitle="Report an item"
              onAction={() => navigation.navigate('Report')}
            />
          )
        }
      />
    </View>
  );
}

const createStyles = (colors) => ({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { paddingBottom: spacing.sm },
  hero: {
    backgroundColor: colors.hero,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    marginHorizontal: 0,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  greeting: { color: colors.heroMuted, fontSize: font.body - 1, fontWeight: '500' },
  hello: { fontSize: font.hero, fontWeight: '800', color: colors.heroText, letterSpacing: -0.5, marginTop: 2 },
  reportButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow(colors.shadow, 2),
  },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statText: { color: colors.heroText, fontSize: font.small + 1, fontWeight: '600' },
  searchWrap: { marginTop: spacing.lg, ...shadow(colors.shadow, 2), borderRadius: radius.md },
  padded: { paddingHorizontal: spacing.lg },
  filters: { marginTop: spacing.lg, marginBottom: spacing.md },
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', marginRight: spacing.lg },
  results: {
    color: colors.textMuted,
    fontSize: font.small + 1,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  toggle: { color: colors.primary, fontSize: font.small + 1, fontWeight: '700' },
});
