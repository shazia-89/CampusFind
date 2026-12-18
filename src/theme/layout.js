import { Platform } from 'react-native';

// One spacing scale (multiples of 4) and one type scale, used by every screen.
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

export const font = {
  small: 12,
  body: 15,
  title: 17,
  heading: 22,
  hero: 28,
};

// Soft, platform-aware shadow: iOS uses shadow* props, Android uses elevation, web uses boxShadow.
export function shadow(color, level = 1) {
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOpacity: level === 1 ? 0.06 : 0.12,
      shadowRadius: level === 1 ? 12 : 20,
      shadowOffset: { width: 0, height: level === 1 ? 4 : 8 },
    },
    android: { elevation: level === 1 ? 2 : 6 },
    default: {
      boxShadow: level === 1 ? '0px 4px 16px rgba(15, 23, 42, 0.06)' : '0px 10px 30px rgba(15, 23, 42, 0.12)',
    },
  });
}
