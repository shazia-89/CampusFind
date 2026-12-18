import { Alert, Platform } from 'react-native';

// Alert.alert works on iOS and Android, but does nothing in a web browser.
// These two helpers use the browser's own dialogs on the web, so the app behaves the same everywhere.

export function showMessage(title, message) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

export function confirmAction({ title, message, confirmText, onConfirm }) {
  if (Platform.OS === 'web') {
    if (window.confirm(message ? `${title}\n\n${message}` : title)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}
