import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';

// Usage: const styles = useStyles(createStyles);
// createStyles(colors) returns a style object; it is rebuilt only when the theme changes.
export function useStyles(createStyles) {
  const { colors } = useAppTheme();
  return useMemo(() => StyleSheet.create(createStyles(colors)), [colors, createStyles]);
}
