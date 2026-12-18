import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

// Basic animation (Week 12): the child fades in and slides up a little.
// useNativeDriver moves the animation to the native thread, so it stays smooth.
export default function FadeInView({ children, delay = 0, style }) {
  // useState with an initializer creates the Animated.Value only once.
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 350,
      delay,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, delay]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  return <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>{children}</Animated.View>;
}
