import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const notificationService = {
  async requestPermissions(): Promise<boolean> {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  },

  async getPushToken(): Promise<string | null> {
    const granted = await this.requestPermissions();
    if (!granted) return null;
    try {
      const token = await Notifications.getExpoPushTokenAsync();
      return token.data;
    } catch {
      // Expo Go / simulator may not support push tokens in all environments
      return null;
    }
  },

  async scheduleLocalReminder(title: string, body: string, secondsFromNow = 5) {
    return Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsFromNow,
      },
    });
  },

  async ensureAndroidChannel() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'UrChecker',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
  },
};
