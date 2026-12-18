import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';
import { LoadingState } from '../components/StateViews';
import MainTabs from './MainTabs';
import WelcomeScreen from '../screens/WelcomeScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ItemDetailsScreen from '../screens/ItemDetailsScreen';
import ReportItemScreen from '../screens/ReportItemScreen';
import ActivityScreen from '../screens/ActivityScreen';
import AboutScreen from '../screens/AboutScreen';
import ClaimScreen from '../screens/ClaimScreen';

const Stack = createNativeStackNavigator();

// Deep links: campusfind://items/seed_1 opens the details screen directly.
const linking = {
  prefixes: [Linking.createURL('/'), 'campusfind://'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          Browse: 'browse',
          Report: 'report',
          MyItems: 'my-items',
          Saved: 'saved',
          Profile: 'profile',
        },
      },
      ItemDetails: 'items/:itemId',
      About: 'about',
      Activity: 'activity',
    },
  },
};

// Stack navigator on top of the tabs.
// Not signed in -> only the Welcome screen exists (auth flow).
export default function RootNavigator() {
  const { user, isRestoring, hasOnboarded } = useAuth();
  const { colors, isDark } = useAppTheme();

  if (isRestoring) return <LoadingState message="Starting CampusFind…" />;

  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme} linking={linking}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '700' },
          headerTintColor: colors.text,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="ItemDetails"
              component={ItemDetailsScreen}
              options={({ route }) => ({ title: route.params?.title ?? 'Item' })}
            />
            <Stack.Screen
              name="EditItem"
              component={ReportItemScreen}
              options={{ title: 'Edit report', presentation: 'modal' }}
            />
            <Stack.Screen name="Activity" component={ActivityScreen} options={{ title: 'Activity & messages' }} />
            <Stack.Screen name="Claim" component={ClaimScreen} options={{ title: 'Contact', presentation: 'modal' }} />
            <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About' }} />
          </>
        ) : (
          <>
            {!hasOnboarded ? (
              <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
            ) : null}
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
