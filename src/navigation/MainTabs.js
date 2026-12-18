import { createBottomTabNavigator, BottomTabBar } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useRecovery } from '../context/RecoveryContext';
import DashboardScreen from '../screens/DashboardScreen';
import BrowseScreen from '../screens/BrowseScreen';
import ReportItemScreen from '../screens/ReportItemScreen';
import MyItemsScreen from '../screens/MyItemsScreen';
import SavedScreen from '../screens/SavedScreen';
import ProfileScreen from '../screens/ProfileScreen';
const Tab = createBottomTabNavigator();
const ICONS = {
  Home: 'grid',
  Browse: 'compass',
  Report: 'add-circle',
  MyItems: 'document-text',
  Saved: 'heart',
  Profile: 'person-circle',
};
const LABELS = {
  Home: 'Dashboard',
  Browse: 'Explore items',
  Report: 'New report',
  MyItems: 'My reports',
  Saved: 'Saved items',
  Profile: 'Profile & settings',
};
function Sidebar({ state, navigation }) {
  const { colors } = useAppTheme(),
    { user } = useAuth(),
    rec = useRecovery();
  const unread = rec.notices.filter((n) => n.email === user.email && !n.read).length;
  return (
    <View
      style={{
        width: 238,
        backgroundColor: colors.surface,
        borderRightWidth: 1,
        borderColor: colors.border,
        padding: 18,
        paddingTop: 26,
        gap: 22,
      }}
    >
      <View style={{ flexDirection: 'row', gap: 11, alignItems: 'center' }}>
        <View
          style={{
            backgroundColor: colors.primary,
            width: 42,
            height: 42,
            borderRadius: 13,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="locate" size={27} color="#fff" />
        </View>
        <View>
          <Text style={{ fontSize: 19, fontWeight: '800', color: colors.text, letterSpacing: -0.8 }}>CampusFind</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>Campus recovery hub</Text>
        </View>
      </View>
      <View style={{ gap: 5 }}>
        {state.routes.map((r, i) => {
          const active = state.index === i;
          return (
            <Pressable
              key={r.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: r.key, canPreventDefault: true });
                if (!active && !event.defaultPrevented) navigation.navigate(r.name, r.params);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 11,
                borderRadius: 12,
                padding: 13,
                backgroundColor: active ? colors.primary : 'transparent',
              }}
            >
              <Ionicons name={ICONS[r.name]} size={21} color={active ? colors.primaryText : colors.textMuted} />
              <Text
                style={{
                  color: active ? colors.primaryText : colors.text,
                  fontWeight: active ? '700' : '500',
                  fontSize: 14,
                }}
              >
                {LABELS[r.name]}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Activity')}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13 }}
        >
          <Ionicons name="notifications-outline" color={colors.textMuted} size={21} />
          <Text style={{ color: colors.text, fontSize: 14 }}>Activity inbox {unread ? '(' + unread + ')' : ''}</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ padding: 12, borderRadius: 12, backgroundColor: colors.surfaceAlt }}>
        <Text style={{ color: colors.text, fontWeight: '700' }}>{user.name}</Text>
        <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>
          {user.email}
        </Text>
      </View>
    </View>
  );
}
function DesktopHeader({ navigation, route }) {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const rec = useRecovery();
  const unread = rec.notices.filter((n) => n.email === user.email && !n.read).length;
  return (
    <View
      style={{
        height: 65,
        paddingHorizontal: 26,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <Text style={{ color: colors.textMuted, fontSize: 14 }}>
        CampusFind / <Text style={{ color: colors.text, fontWeight: '700' }}>{LABELS[route.name]}</Text>
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 17 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Browse')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 7,
            padding: 10,
            backgroundColor: colors.surfaceAlt,
            borderRadius: 9,
          }}
        >
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <Text style={{ color: colors.textMuted }}>Search campus</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open inbox"
          onPress={() => navigation.navigate('Activity', { tab: 'notices' })}
          style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}
        >
          <Ionicons name="notifications-outline" color={colors.text} size={23} />
          {unread ? <Text style={{ color: colors.primary, fontWeight: '800' }}>{unread}</Text> : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => navigation.navigate('Profile')}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.primary,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: colors.primaryText, fontWeight: '800' }}>{user.name[0].toUpperCase()}</Text>
        </Pressable>
      </View>
    </View>
  );
}
export default function MainTabs() {
  const { colors } = useAppTheme(),
    { width } = useWindowDimensions();
  const wide = width >= 1000;
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => (wide ? <Sidebar {...props} /> : <BottomTabBar {...props} />)}
      screenOptions={({ route }) => ({
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          ...(wide ? { width: 238 } : { height: 65 }),
        },
        header: wide ? (props) => <DesktopHeader {...props} /> : undefined,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        tabBarLabelStyle: { fontSize: 10 },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={focused ? ICONS[route.name] : ICONS[route.name] + '-outline'} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ headerShown: wide, title: 'Home' }} />
      <Tab.Screen name="Browse" component={BrowseScreen} options={{ headerShown: wide, title: 'Browse' }} />
      <Tab.Screen
        name="Report"
        component={ReportItemScreen}
        options={{ title: 'Report an item', tabBarLabel: 'Report' }}
      />
      <Tab.Screen name="MyItems" component={MyItemsScreen} options={{ title: 'My reports', tabBarLabel: 'My items' }} />
      <Tab.Screen name="Saved" component={SavedScreen} options={{ title: 'Saved items', tabBarLabel: 'Saved' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
