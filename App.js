import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useAppTheme } from './src/context/ThemeContext';
import { AuthProvider } from './src/context/AuthContext';
import { ItemsProvider } from './src/context/ItemsContext';
import { RecoveryProvider } from './src/context/RecoveryContext';
import RootNavigator from './src/navigation/RootNavigator';

// App entry: providers wrap the navigation, so every screen can use the contexts.
// Order: theme -> account -> items data -> screens.
export default function App({ itemsApi }) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ItemsProvider {...(itemsApi ? { api: itemsApi } : {})}>
            <ThemedStatusBar />
            <RecoveryProvider>
              <RootNavigator />
            </RecoveryProvider>
          </ItemsProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemedStatusBar() {
  const { isDark } = useAppTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
}
