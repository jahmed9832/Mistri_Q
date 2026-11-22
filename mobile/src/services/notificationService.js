import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { apiRequest } from './api';

// Set up how notifications should be displayed when the app is OPEN/FOREGROUND
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token = null;

  // Set up Android notification channel (High priority, sound, vibration)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('mistriq-bookings', {
      name: 'Mistri_Q Bookings & Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#10B981',
      sound: 'default',
    });
  }

  // Real physical device or simulator
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permission not granted.');
      return null;
    }

    // Get Expo push token
    const tokenData = await Notifications.getExpoPushTokenAsync();
    token = tokenData.data;
    console.log('[Mistri_Q Expo Push Token]:', token);

    // Save token to backend for the logged-in user
    if (token) {
      await apiRequest('/api/auth/push-token', {
        method: 'POST',
        body: JSON.stringify({ pushToken: token }),
      });
    }
  } catch (error) {
    console.warn('[Push Notification Registration]:', error.message);
  }

  return token;
}
