import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useItems } from '../context/ItemsContext';
import { useStyles } from '../theme/useStyles';
import { spacing } from '../theme/layout';
import ItemList from '../components/ItemList';
import { EmptyState } from '../components/StateViews';

// Items the student marked with a heart (ids are saved in AsyncStorage).
export default function SavedScreen({ navigation }) {
  const { items, favorites } = useItems();
  const styles = useStyles(createStyles);
  const saved = useMemo(
    () => favorites.map((id) => items.find((i) => i.id === id)).filter(Boolean),
    [favorites, items],
  );
  const openItem = useCallback(
    (item) => navigation.navigate('ItemDetails', { itemId: item.id, title: item.title }),
    [navigation],
  );

  return (
    <View style={styles.screen}>
      <ItemList
        testID="saved-list"
        items={saved}
        onPressItem={openItem}
        ListHeaderComponent={<View style={styles.top} />}
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="No saved items"
            message="Tap the heart on any item to follow it here."
            actionTitle="Browse items"
            onAction={() => navigation.navigate('Browse')}
          />
        }
      />
    </View>
  );
}

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  top: { height: spacing.lg },
});
