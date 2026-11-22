import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { apiRequest } from './api';

// Set up how notifications should be displayed when the app is OPEN/FOREGROUND
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (e) {
  // Silent fallback
}

export async function registerForPushNotificationsAsync() {
  let token = null;

  try {
    // 1. Check if running inside Expo Go client
    // Remote push notifications are removed from Expo Go since SDK 53.
    // They work seamlessly in standalone Android APK / Development build.
    const isExpoGo =
      Constants.appOwnership === 'expo' ||
      Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

    if (isExpoGo) {
      return null;
    }

    // 2. Android Notification Channel for Standalone / Dev builds
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('mistriq-bookings', {
          name: 'Mistri_Q Bookings & Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#10B981',
        });
      } catch (channelErr) {
        // Safe fallback
      }
    }

    if (!Device.isDevice) {
      console.log('[Push Notification]: Push notifications require a physical device');
      return null;
    }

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

    // 3. Get Expo push token
    const tokenData = await Notifications.getExpoPushTokenAsync();
    token = tokenData?.data;
    console.log('[Mistri_Q Expo Push Token]:', token);

    // 4. Save token to backend for the logged-in user
    if (token) {
      await apiRequest('/api/auth/push-token', {
        method: 'POST',
        body: JSON.stringify({ pushToken: token }),
      });
    }
  } catch (error) {
    console.log('[Push Notification Registration]:', error?.message);
  }

  return token;
}
