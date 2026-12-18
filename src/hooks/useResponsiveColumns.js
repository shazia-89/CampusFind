import { useWindowDimensions } from 'react-native';

// Phones get 1 column, tablets / landscape get 2, big screens (web) get 3.
export function getColumnCount(width) {
  if (width >= 1100) return 3;
  if (width >= 700) return 2;
  return 1;
}

export function useResponsiveColumns() {
  const { width } = useWindowDimensions();
  return { columns: getColumnCount(width >= 1000 ? width - 238 : width), width, isWide: width >= 700 };
}
