import { View, Text, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
export function Page({ title, subtitle, action, children }) {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: width > 900 ? 32 : 18,
        paddingTop: Math.max(width > 900 ? 32 : 18, insets.top + 12),
        paddingBottom: 40,
        width: '100%',
        maxWidth: 1400,
        alignSelf: 'center',
        gap: 20,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <View style={{ flex: 1, minWidth: 180 }}>
          <Text style={{ fontSize: width > 900 ? 32 : 27, fontWeight: '800', color: colors.text, letterSpacing: -0.8 }}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: 5, lineHeight: 21 }}>{subtitle}</Text>
          ) : null}
        </View>
        {action}
      </View>
      {children}
    </ScrollView>
  );
}
export function Panel({ children, style }) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 18,
          padding: 18,
          gap: 12,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function H({ children }) {
  const { colors } = useAppTheme();
  return <Text style={{ fontSize: 19, fontWeight: '800', color: colors.text, letterSpacing: -0.4 }}>{children}</Text>;
}
export function Copy({ children, style }) {
  const { colors } = useAppTheme();
  return <Text style={[{ fontSize: 14, lineHeight: 21, color: colors.textMuted }, style]}>{children}</Text>;
}
export function InlineLink({ label, onPress, icon = 'arrow-forward' }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 }}
    >
      <Text style={{ fontSize: 14, fontWeight: '700', color: colors.primary }}>{label}</Text>
      <Ionicons name={icon} size={16} color={colors.primary} />
    </Pressable>
  );
}
export function Metric({ label, value, icon, tone }) {
  const { colors } = useAppTheme();
  return (
    <Panel style={{ flexGrow: 1, flexBasis: 130, padding: 16 }}>
      <View
        style={{
          width: 38,
          height: 38,
          backgroundColor: colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12,
        }}
      >
        <Ionicons name={icon} size={20} color={tone || colors.primary} />
      </View>
      <Text style={{ color: colors.text, fontSize: 29, fontWeight: '800' }}>{value}</Text>
      <Copy>{label}</Copy>
    </Panel>
  );
}
