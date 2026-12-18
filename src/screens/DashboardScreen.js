import { useMemo } from 'react';
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useRecovery } from '../context/RecoveryContext';
import { useAppTheme } from '../context/ThemeContext';
import { getMetrics, rankMatches } from '../utils/recovery';
import { Page, Panel, H, Copy, Metric, InlineLink } from '../components/Studio';
import AppButton from '../components/AppButton';
import ItemPhoto from '../components/ItemPhoto';
import StatusBadge from '../components/StatusBadge';
import { CATEGORIES } from '../constants/categories';
export default function DashboardScreen({ navigation }) {
  const { user } = useAuth(),
    { items, status, error, refresh } = useItems(),
    rec = useRecovery(),
    { colors } = useAppTheme(),
    { width } = useWindowDimensions();
  const open = (i) => navigation.navigate('ItemDetails', { itemId: i.id, title: i.title });
  const metrics = useMemo(() => getMetrics(items), [items]);
  const mine = useMemo(
    () =>
      items
        .filter((i) => i.ownerEmail === user.email)
        .flatMap((i) => rankMatches(i, items).filter((m) => m.score >= 65 && m.item.ownerEmail !== user.email))
        .sort((a, b) => b.score - a.score),
    [items, user.email],
  );
  const recent = [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 4);
  const unread = rec.notices.filter((n) => n.email === user.email && !n.read).length;
  const categories = CATEGORIES.map((c) => ({ ...c, count: items.filter((i) => i.category === c.id).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - i));
    const local = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, '0'),
      String(day.getDate()).padStart(2, '0'),
    ].join('-');
    return {
      label: day.toLocaleDateString('en', { weekday: 'short' }),
      count: items.filter((x) => x.date === local).length,
    };
  });
  return (
    <Page
      title={'Welcome, ' + user.name.split(' ')[0]}
      subtitle="Here is what is happening around your campus."
      action={
        <AppButton
          title={unread ? 'Inbox (' + unread + ')' : 'Inbox'}
          icon="notifications-outline"
          variant="secondary"
          onPress={() => navigation.navigate('Activity')}
        />
      }
    >
      <View
        style={{
          backgroundColor: '#21245B',
          padding: width > 900 ? 30 : 22,
          borderRadius: 24,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 15,
        }}
      >
        <View style={{ flex: 1, gap: 12 }}>
          <Text style={{ fontSize: 11, color: '#C4B5FD', fontWeight: '800', letterSpacing: 1.5 }}>
            CAMPUS LOST & FOUND
          </Text>
          <Text style={{ fontSize: width > 900 ? 34 : 27, color: '#FFFFFF', fontWeight: '800', letterSpacing: -1 }}>
            Find what matters.
          </Text>
          <Text style={{ fontSize: 15, color: '#E0E7FF', lineHeight: 23 }}>
            Report an item, discover possible matches, and reconnect belongings with their owners.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <AppButton title="Report an item" icon="add" onPress={() => navigation.navigate('Report')} />
            <Pressable
              onPress={() => navigation.navigate('Browse')}
              accessibilityRole="button"
              style={{ justifyContent: 'center', padding: 12 }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Explore reports →</Text>
            </Pressable>
          </View>
        </View>
        {width > 720 ? (
          <View
            style={{
              width: 116,
              height: 116,
              borderRadius: 36,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#383791',
              transform: [{ rotate: '-10deg' }],
            }}
          >
            <Ionicons name="locate" size={75} color="#D8B4FE" />
          </View>
        ) : null}
      </View>
      {error ? (
        <Panel>
          <Copy>{error}</Copy>
          <InlineLink label="Retry loading reports" onPress={refresh} />
        </Panel>
      ) : null}
      {status === 'loading' ? <Copy>Loading campus activity…</Copy> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Metric label="Total reports" value={metrics.total} icon="layers-outline" />
        <Metric label="Active lost" value={metrics.lost} icon="search-outline" tone={colors.lost} />
        <Metric label="Active found" value={metrics.found} icon="location-outline" tone={colors.found} />
        <Metric label="Returned" value={metrics.returned} icon="checkmark-done" tone={colors.found} />
      </View>
      <View style={{ flexDirection: width > 950 ? 'row' : 'column', gap: 14 }}>
        <Panel style={{ flex: 1 }}>
          <H>Recovery overview</H>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
            <Text style={{ color: colors.primary, fontSize: 40, fontWeight: '800' }}>{metrics.rate}%</Text>
            <Copy>of all reports returned</Copy>
          </View>
          <View style={{ height: 12, borderRadius: 6, backgroundColor: colors.surfaceAlt, overflow: 'hidden' }}>
            <View style={{ backgroundColor: colors.found, height: 12, width: metrics.rate + '%' }} />
          </View>
          <Copy>
            {metrics.returned} of {metrics.total} reports resolved
          </Copy>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Copy style={{ color: colors.lost }}>● {metrics.lost} lost</Copy>
            <Copy style={{ color: colors.found }}>● {metrics.found} found</Copy>
          </View>
          <View style={{ marginTop: 10, gap: 10 }}>
            <H>Reports by incident date</H>
            <View style={{ flexDirection: 'row', height: 100, alignItems: 'flex-end', gap: 5 }}>
              {week.map((d, i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{d.count}</Text>
                  <View
                    style={{
                      backgroundColor: colors.primary,
                      borderRadius: 5,
                      width: '75%',
                      height: Math.max(3, (60 * d.count) / Math.max(1, ...week.map((x) => x.count))),
                    }}
                  />
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>{d.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </Panel>
        <Panel style={{ flex: 1 }}>
          <H>Top categories</H>
          {categories.map((c) => (
            <View key={c.id} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Copy>{c.label}</Copy>
                <Copy>{c.count}</Copy>
              </View>
              <View style={{ height: 7, borderRadius: 6, backgroundColor: colors.surfaceAlt, overflow: 'hidden' }}>
                <View
                  style={{
                    height: 7,
                    borderRadius: 6,
                    width: Math.round((c.count / Math.max(1, metrics.total)) * 100) + '%',
                    backgroundColor: colors.primary,
                  }}
                />
              </View>
            </View>
          ))}
        </Panel>
      </View>
      <Panel>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H>Recent reports</H>
          <InlineLink label="View all" onPress={() => navigation.navigate('Browse')} />
        </View>
        {recent.map((i) => (
          <Pressable
            key={i.id}
            accessibilityRole="button"
            onPress={() => open(i)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 7,
              borderBottomWidth: 1,
              borderColor: colors.border,
            }}
          >
            <ItemPhoto
              uri={i.photoUri}
              category={i.category}
              type={i.type}
              style={{ width: 72, height: 60, borderRadius: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }} numberOfLines={1}>
                {i.title}
              </Text>
              <Copy>{i.location}</Copy>
            </View>
            <StatusBadge type={i.type} status={i.status} />
          </Pressable>
        ))}
      </Panel>
      <Panel>
        <H>Suggested matches</H>
        {mine.length ? (
          mine
            .slice(0, 3)
            .map((m, i) => (
              <InlineLink
                key={m.item.id + i}
                label={m.item.title + ' · ' + m.score + '%'}
                onPress={() => open(m.item)}
              />
            ))
        ) : (
          <Copy>
            Report an item to see personalized suggestions based on category, campus location, date and keywords.
          </Copy>
        )}
      </Panel>
    </Page>
  );
}
