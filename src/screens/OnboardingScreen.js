import { useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { font, radius, spacing } from '../theme/layout';
import AppButton from '../components/AppButton';

export const SLIDES = [
  {
    id: 'report',
    icon: 'megaphone',
    title: 'Lost something?',
    text: 'Report it in 30 seconds with a photo, the place and the date. The whole campus can see it.',
  },
  {
    id: 'search',
    icon: 'search',
    title: 'Found something?',
    text: 'Search and filter every report. Add a secret question so only the real owner can claim it.',
  },
  {
    id: 'return',
    icon: 'happy',
    title: 'Get it back',
    text: 'Contact each other safely, follow items you care about and mark them as returned.',
  },
];

// Three intro slides shown once, before sign-in. A horizontal, paged FlatList.
export default function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const { width } = useWindowDimensions();
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const goNext = () => {
    if (isLast) {
      completeOnboarding();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    setIndex(index + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable onPress={completeOnboarding} accessibilityRole="button" hitSlop={10} testID="onboarding-skip">
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>
      <FlatList
        ref={listRef}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={SLIDES}
        keyExtractor={(slide) => slide.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.iconCircle}>
              <Ionicons name={item.icon} size={64} color={colors.primary} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.text}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => (
            <View key={slide.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <AppButton
          testID="onboarding-next"
          title={isLast ? 'Get started' : 'Next'}
          icon={isLast ? 'checkmark' : 'arrow-forward'}
          onPress={goNext}
        />
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors) => ({
  safe: { flex: 1, backgroundColor: colors.background },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', padding: spacing.lg },
  skip: { color: colors.textMuted, fontSize: font.body, fontWeight: '600' },
  list: { flex: 1 },
  listContent: { flexGrow: 1, alignItems: 'stretch' },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  title: { fontSize: font.hero, fontWeight: '800', color: colors.text, textAlign: 'center', letterSpacing: -0.5 },
  text: {
    fontSize: font.body + 1,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 24,
    maxWidth: 420,
  },
  footer: { padding: spacing.xl, gap: spacing.xl, width: '100%', maxWidth: 520, alignSelf: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.border },
  dotActive: { width: 24, backgroundColor: colors.primary },
});
