import { useState } from 'react';
import { Animated, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';

// Heart icon that "pops" (spring animation) when pressed.
export default function FavoriteButton({ active, onToggle, size = 22, testID }) {
  const { colors } = useAppTheme();
  const [scale] = useState(() => new Animated.Value(1));

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.35, duration: 110, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();
    onToggle();
  };

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={active ? 'Remove from saved' : 'Save item'}
      accessibilityState={{ selected: active }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={active ? 'heart' : 'heart-outline'}
          size={size}
          color={active ? colors.lost : colors.textMuted}
        />
      </Animated.View>
    </Pressable>
  );
}
