import { useLayoutEffect, useState } from 'react';
import { Linking, ScrollView, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useAppTheme } from '../context/ThemeContext';
import { useRecovery } from '../context/RecoveryContext';
import { rankMatches } from '../utils/recovery';
import { Panel, H, Copy, InlineLink } from '../components/Studio';
import FormField from '../components/FormField';
import { useItem } from '../hooks/useItem';
import { useResponsiveColumns } from '../hooks/useResponsiveColumns';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import { getCategory } from '../constants/categories';
import { formatRelativeDay } from '../utils/date';
import { friendlyMessage } from '../api/ApiError';
import { confirmAction, showMessage } from '../utils/dialogs';
import ItemPhoto from '../components/ItemPhoto';
import StatusBadge from '../components/StatusBadge';
import FavoriteButton from '../components/FavoriteButton';
import StatusTimeline from '../components/StatusTimeline';
import AppButton from '../components/AppButton';
import { ErrorState, LoadingState } from '../components/StateViews';

// Details of one item. Receives `itemId` through navigation params.
export default function ItemDetailsScreen({ route, navigation }) {
  const { itemId } = route.params;
  const { user } = useAuth();
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const { isWide } = useResponsiveColumns();
  const { items, favorites, toggleFavorite, updateItem, deleteItem } = useItems();
  const recovery = useRecovery();
  const [proof, setProof] = useState(''),
    [flag, setFlag] = useState(''),
    [showFlag, setShowFlag] = useState(false),
    [claimError, setClaimError] = useState('');
  const { item, isLoading, error, reload } = useItem(itemId);
  const [busyAction, setBusyAction] = useState(null);

  const isOwner = item && user && item.ownerEmail === user.email;
  const isFavorite = favorites.includes(itemId);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <FavoriteButton testID="details-favorite" active={isFavorite} onToggle={() => toggleFavorite(itemId)} />
      ),
    });
  }, [navigation, isFavorite, itemId, toggleFavorite]);

  if (!item && isLoading) return <LoadingState message="Loading item…" />;
  if (!item) return <ErrorState message={error ?? 'Item not found.'} onRetry={reload} />;

  const category = getCategory(item.category);
  const isLost = item.type === 'lost';

  const callOwner = () => Linking.openURL(`tel:${item.contactPhone.replace(/[^+\d]/g, '')}`).catch(() => {});

  const shareItem = () =>
    Share.share({
      message: `${isLost ? 'LOST' : 'FOUND'} on campus: ${item.title} (${item.location}). Open CampusFind: campusfind://items/${item.id}`,
    });

  const toggleResolved = async () => {
    setBusyAction('resolve');
    try {
      const updated = await updateItem(item.id, { status: item.status === 'resolved' ? 'open' : 'resolved' });
      if (updated.status === 'resolved') {
        const c = recovery?.claims.find((c) => c.itemId === item.id && c.status === 'approved');
        if (c) recovery.send({ type: 'decision', id: c.id, item: updated, status: 'returned' });
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      showMessage('Could not update', friendlyMessage(e));
    } finally {
      setBusyAction(null);
    }
  };

  const confirmDelete = () => {
    confirmAction({
      title: 'Delete this report?',
      message: 'This cannot be undone.',
      confirmText: 'Delete',
      onConfirm: async () => {
        setBusyAction('delete');
        try {
          await deleteItem(item.id);
          navigation.goBack();
        } catch (e) {
          setBusyAction(null);
          showMessage('Could not delete', friendlyMessage(e));
        }
      },
    });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, isWide && styles.wide]}
      testID="details-screen"
    >
      <ItemPhoto uri={item.photoUri} category={item.category} type={item.type} style={styles.photo} iconSize={72} />

      <View style={styles.headerRow}>
        <StatusBadge type={item.type} status={item.status} />
        <Text style={styles.category}>{category.label}</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      {item.brand || item.color ? <Copy>{[item.brand, item.color].filter(Boolean).join(' · ')}</Copy> : null}
      {item.contactPreference ? <Copy>Preferred contact: {item.contactPreference}</Copy> : null}

      <View style={styles.infoCard}>
        <InfoRow
          icon="location-outline"
          label="Where"
          value={[item.location, item.locationDetails].filter(Boolean).join(' · ')}
          colors={colors}
          styles={styles}
        />
        <InfoRow
          icon="calendar-outline"
          label={isLost ? 'Lost' : 'Found'}
          value={`${formatRelativeDay(item.date)} (${item.date})`}
          colors={colors}
          styles={styles}
        />
        <InfoRow
          icon="person-outline"
          label="Reported by"
          value={isOwner ? `${item.ownerName} (you)` : item.ownerName}
          colors={colors}
          styles={styles}
        />
      </View>

      {item.description ? (
        <>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{item.description}</Text>
        </>
      ) : null}

      {item.history?.length ? (
        <>
          <Text style={styles.sectionTitle}>Timeline</Text>
          <StatusTimeline history={item.history} />
        </>
      ) : null}

      {item.type === 'found' && item.verificationQuestion && isOwner ? (
        <Text style={styles.muted}>Your secret question: {item.verificationQuestion}</Text>
      ) : null}

      {item.status === 'resolved' ? (
        <View style={styles.resolvedNote}>
          <Ionicons name="checkmark-circle" size={20} color={colors.found} />
          <Text style={styles.resolvedText}>This item is back with its owner. 🎉</Text>
        </View>
      ) : null}

      {!isOwner && item.status === 'open' && item.type === 'found' && recovery?.ready ? (
        <Panel style={{ marginTop: 20 }}>
          <H>Ownership claim</H>
          {recovery.claims.some((c) => c.itemId === item.id && c.claimant === user.email && c.status !== 'rejected') ? (
            <InlineLink label="Track your claim" onPress={() => navigation.navigate('Activity', { tab: 'claims' })} />
          ) : (
            <>
              <Copy>Describe a private identifying feature of the item. The finder will review your request.</Copy>
              <FormField
                label={item.verificationQuestion || 'Proof of ownership'}
                value={proof}
                onChangeText={setProof}
                maxLength={300}
                multiline
                error={claimError}
              />
              <AppButton
                title="Submit ownership claim"
                icon="shield-checkmark-outline"
                onPress={() => {
                  if (proof.trim().length < 8) {
                    setClaimError('Please provide at least 8 characters.');
                    return;
                  }
                  recovery.send({ type: 'claim', item, proof });
                  navigation.navigate('Activity', { tab: 'claims' });
                }}
              />
            </>
          )}
        </Panel>
      ) : null}
      {!isOwner && item.status === 'open' && recovery?.ready ? (
        <Panel style={{ marginTop: 15 }}>
          <H>Contact & safety</H>
          <AppButton
            title="Message reporter"
            icon="chatbubble-outline"
            variant="secondary"
            onPress={() => navigation.navigate('Activity', { tab: 'messages', itemId: item.id, peer: item.ownerEmail })}
          />
          <InlineLink
            label={showFlag ? 'Cancel flag' : 'Flag inappropriate report'}
            icon="flag-outline"
            onPress={() => setShowFlag(!showFlag)}
          />
          {showFlag ? (
            <>
              <FormField label="Reason for flag" value={flag} onChangeText={setFlag} maxLength={200} />
              <AppButton
                title="Submit flag"
                disabled={!flag.trim()}
                onPress={() => {
                  recovery.send({ type: 'flag', item, reason: flag });
                  setFlag('');
                  setShowFlag(false);
                  navigation.navigate('Activity', { tab: 'notices' });
                }}
              />
            </>
          ) : null}
        </Panel>
      ) : null}
      {rankMatches(item, items).length ? (
        <Panel style={{ marginTop: 20 }}>
          <H>Possible matches</H>
          <Copy>Similarity is a transparent heuristic, not proof of ownership.</Copy>
          {rankMatches(item, items)
            .slice(0, 3)
            .map((m) => (
              <View key={m.item.id} style={{ gap: 4 }}>
                <InlineLink
                  label={
                    m.item.title +
                    ' · ' +
                    m.score +
                    '% ' +
                    (m.score >= 75 ? 'high' : m.score >= 55 ? 'medium' : 'low') +
                    ' similarity'
                  }
                  onPress={() => navigation.push('ItemDetails', { itemId: m.item.id, title: m.item.title })}
                />
                <Copy>{m.reasons.join(' • ')}</Copy>
              </View>
            ))}
        </Panel>
      ) : null}
      <View style={styles.actions}>
        {isOwner ? (
          <>
            <AppButton
              testID="resolve-button"
              title={item.status === 'resolved' ? 'Reopen report' : isLost ? 'I got it back!' : 'Returned to owner'}
              icon={item.status === 'resolved' ? 'refresh' : 'checkmark-done'}
              loading={busyAction === 'resolve'}
              onPress={toggleResolved}
            />
            <AppButton
              title="Edit report"
              icon="create-outline"
              variant="secondary"
              onPress={() => navigation.navigate('EditItem', { itemId: item.id })}
            />
            <AppButton
              testID="delete-button"
              title="Delete report"
              icon="trash-outline"
              variant="danger"
              loading={busyAction === 'delete'}
              onPress={confirmDelete}
            />
          </>
        ) : (
          <>
            {item.status !== 'resolved' ? (
              <AppButton
                testID="contact-button"
                title={isLost ? 'I found this item' : 'This is mine!'}
                icon="mail-outline"
                onPress={() => navigation.navigate('Claim', { itemId: item.id })}
              />
            ) : null}
            {item.contactPhone ? (
              <AppButton title="Call" icon="call-outline" variant="secondary" onPress={callOwner} />
            ) : null}
          </>
        )}
        <AppButton title="Share" icon="share-social-outline" variant="ghost" onPress={shareItem} />
      </View>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value, colors, styles }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  wide: { maxWidth: 720, width: '100%', alignSelf: 'center' },
  photo: { width: '100%', height: 260, borderRadius: radius.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  category: { color: colors.textMuted, fontSize: font.small + 1 },
  title: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  infoLabel: {
    color: colors.textMuted,
    fontSize: font.small,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: { flex: 1, color: colors.text, fontSize: font.body - 1, fontWeight: '500' },
  sectionTitle: {
    fontSize: font.title,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  description: { fontSize: font.body, color: colors.text, lineHeight: 22 },
  muted: { color: colors.textMuted, fontSize: font.small + 1, marginTop: spacing.sm },
  resolvedNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.foundSoft,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },
  resolvedText: { color: colors.text, fontWeight: '600' },
  actions: { gap: spacing.sm, marginTop: spacing.xl },
});
