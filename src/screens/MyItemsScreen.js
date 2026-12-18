import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useStyles } from '../theme/useStyles';
import { spacing } from '../theme/layout';
import SegmentedControl from '../components/SegmentedControl';
import ItemList from '../components/ItemList';
import { EmptyState, LoadingState } from '../components/StateViews';

// Reports created by the signed-in student, split into Active / Returned.
export default function MyItemsScreen({ navigation }) {
  const { user } = useAuth();
  const { items, status, isRefreshing, refresh } = useItems();
  const styles = useStyles(createStyles);
  const [tab, setTab] = useState('open');

  const mine = useMemo(
    () =>
      items
        .filter((i) => i.ownerEmail === user.email && i.status === tab)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items, user.email, tab],
  );
  const openItem = useCallback(
    (item) => navigation.navigate('ItemDetails', { itemId: item.id, title: item.title }),
    [navigation],
  );

  if (status === 'loading') return <LoadingState />;

  return (
    <View style={styles.screen}>
      <ItemList
        testID="my-items-list"
        items={mine}
        onPressItem={openItem}
        refreshing={isRefreshing}
        onRefresh={refresh}
        ListHeaderComponent={
          <View style={styles.header}>
            <SegmentedControl
              testIDPrefix="my-tab"
              value={tab}
              onChange={setTab}
              options={[
                { id: 'open', label: 'Active' },
                { id: 'resolved', label: 'Returned' },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          tab === 'open' ? (
            <EmptyState
              icon="document-text-outline"
              title="No active reports"
              message="Lost or found something? Create a report in a few seconds."
              actionTitle="Report an item"
              onAction={() => navigation.navigate('Report')}
            />
          ) : (
            <EmptyState
              icon="checkmark-done-outline"
              title="Nothing returned yet"
              message="When an item gets back to its owner, mark it as returned."
            />
          )
        }
      />
    </View>
  );
}

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.lg },
});
