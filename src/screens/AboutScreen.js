import { Linking, ScrollView, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import { API_URL } from '../constants/config';

// App info + credits for the libraries we use (the rubric asks to acknowledge external resources).
const CREDITS = [
  ['Expo', 'https://docs.expo.dev/'],
  ['React Native', 'https://reactnative.dev/'],
  ['React Navigation', 'https://reactnavigation.org/'],
  ['AsyncStorage', 'https://react-native-async-storage.github.io/async-storage/'],
  ['Expo Image Picker & Haptics', 'https://docs.expo.dev/versions/latest/'],
  ['Ionicons (@expo/vector-icons)', 'https://icons.expo.fyi/'],
  ['React Native Testing Library', 'https://callstack.github.io/react-native-testing-library/'],
];

export default function AboutScreen() {
  const styles = useStyles(createStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>CampusFind</Text>
        <Text style={styles.text}>Version {Constants.expoConfig?.version ?? '1.0.0'}</Text>
        <Text style={styles.text}>Server: {API_URL || 'built-in demo server'}</Text>
        <Text style={[styles.text, styles.spaced]}>
          A campus lost-and-found app. Final project for the React Native course (AlmaU).
        </Text>
      </View>
      <Text style={styles.section}>Built with</Text>
      <View style={styles.card}>
        {CREDITS.map(([name, url]) => (
          <Text key={name} style={styles.link} onPress={() => Linking.openURL(url)} accessibilityRole="link">
            {name}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, width: '100%', maxWidth: 720, alignSelf: 'center' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: font.heading, fontWeight: '800', color: colors.text },
  text: { color: colors.textMuted, fontSize: font.body },
  spaced: { marginTop: spacing.sm, lineHeight: 22 },
  section: {
    fontSize: font.small + 1,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  link: { color: colors.primary, fontSize: font.body, fontWeight: '600', paddingVertical: 4 },
});
