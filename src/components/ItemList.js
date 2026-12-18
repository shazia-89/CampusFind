import { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { useItems } from '../context/ItemsContext';
import { useResponsiveColumns } from '../hooks/useResponsiveColumns';
import { spacing } from '../theme/layout';
import ItemCard from './ItemCard';
import FadeInView from './FadeInView';

// Shared list used by Browse, My items and Saved.
// - responsive: 1/2/3 columns depending on screen width
// - performance: keyExtractor, memoized renderItem, limited initial render, removeClippedSubviews={false}
export default function ItemList({
  items,
  onPressItem,
  ListHeaderComponent,
  ListEmptyComponent,
  refreshing,
  onRefresh,
  testID,
  listMode = false,
}) {
  const { colors } = useAppTheme();
  const { favorites, toggleFavorite } = useItems();
  const { columns: responsive } = useResponsiveColumns();
  const columns = listMode ? 1 : responsive;

  const renderItem = useCallback(
    ({ item, index }) => (
      <FadeInView delay={Math.min(index, 8) * 40} style={[styles.cell, { maxWidth: `${100 / columns}%` }]}>
        <ItemCard
          item={item}
          listMode={listMode}
          isFavorite={favorites.includes(item.id)}
          onPress={onPressItem}
          onToggleFavorite={toggleFavorite}
        />
      </FadeInView>
    ),
    [favorites, onPressItem, toggleFavorite, columns, listMode],
  );

  return (
    <FlatList
      testID={testID}
      key={`columns-${columns}`} // FlatList cannot change numColumns on the fly
      data={items}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      contentContainerStyle={[styles.content, items.length === 0 && styles.grow]}
      initialNumToRender={8}
      windowSize={7}
      removeClippedSubviews={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
    />
  );
}

function Separator() {
  return <View style={{ height: spacing.md }} />;
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl, width: '100%', maxWidth: 1400, alignSelf: 'center' },
  grow: { flexGrow: 1 },
  cell: { flex: 1, paddingHorizontal: spacing.sm },
  columnWrapper: { paddingHorizontal: spacing.sm },
});
