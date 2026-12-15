import { Alert, Platform } from 'react-native';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  destructive?: boolean;
};

/**
 * Cross-platform confirm. React Native Web's Alert often fails to surface
 * multi-button dialogs, so web uses window.confirm.
 */
export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  const { title, message, confirmText, cancelText } = options;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      {
        text: cancelText,
        style: 'cancel',
        onPress: () => resolve(false),
      },
      {
        text: confirmText,
        style: options.destructive ? 'destructive' : 'default',
        onPress: () => resolve(true),
      },
    ]);
  });
}
