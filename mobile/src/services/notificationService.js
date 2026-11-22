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
    // 1. Android Notification Channel (Safely wrapped so Expo Go never crashes)
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('mistriq-bookings', {
          name: 'Mistri_Q Bookings & Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#10B981',
        });
      } catch (channelErr) {
        // Expo Go SDK 53 may not allow native channel creation
        console.log('[Notification Channel Notice]:', channelErr?.message);
      }
    }

    // 2. Check if running inside Expo Go client
    // Push notifications (remote) are unavailable in Expo Go on Android since SDK 53
    const isExpoGo =
      Constants.appOwnership === 'expo' ||
      Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

    if (isExpoGo) {
      console.log('[Push Notification]: Running in Expo Go. Push tokens are generated in standalone APK / Development Build.');
      return null;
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
