import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from './api';

const STORAGE_KEY_NOTIF_ENABLED = '@mistriq_notifications_enabled';
const STORAGE_KEY_NOTIF_PROMPTED = '@mistriq_notification_prompt_shown';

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

// Ensure high-priority Android notification channels exist (Heads-up popups + lockscreen display)
export async function setupNotificationChannelsAsync() {
  if (Platform.OS === 'android') {
    try {
      const importanceVal = Notifications.AndroidImportance?.MAX ?? 5;
      const visibilityVal = Notifications.AndroidNotificationVisibility?.PUBLIC ?? 1;

      await Notifications.setNotificationChannelAsync('default', {
        name: 'Mistri_Q সাধারণ নোটিফিকেশন',
        importance: importanceVal,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#10B981',
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: visibilityVal,
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('mistriq-bookings', {
        name: 'Mistri_Q বুকিং ও কাজের আপডেট',
        importance: importanceVal,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#10B981',
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: visibilityVal,
        sound: 'default',
      });
    } catch (channelErr) {
      console.log('Error creating notification channel:', channelErr?.message);
    }
  }
}

// Trigger high-priority heads-up notification locally on the device (pops up on lock screen and banner)
export async function triggerLocalNotificationAsync(title, body, data = {}) {
  try {
    await setupNotificationChannelsAsync();
    const priorityVal = Notifications.AndroidNotificationPriority?.MAX ?? 'max';
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        priority: priorityVal,
        color: '#10B981',
        channelId: 'mistriq-bookings',
      },
      trigger: null, // immediate
    });
  } catch (err) {
    console.log('Error triggering local notification:', err?.message);
  }
}

export async function getNotificationSettings() {
  try {
    const val = await AsyncStorage.getItem(STORAGE_KEY_NOTIF_ENABLED);
    return val !== 'false'; // default true
  } catch (e) {
    return true;
  }
}

export async function setNotificationSettings(enabled) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_NOTIF_ENABLED, enabled ? 'true' : 'false');
    if (enabled) {
      await registerForPushNotificationsAsync();
    }
  } catch (e) {
    console.log('Error saving notification settings:', e);
  }
}

export async function hasShownNotificationPrompt() {
  try {
    const val = await AsyncStorage.getItem(STORAGE_KEY_NOTIF_PROMPTED);
    return val === 'true';
  } catch (e) {
    return false;
  }
}

export async function markNotificationPromptShown() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_NOTIF_PROMPTED, 'true');
  } catch (e) {
    // silent
  }
}

export async function registerForPushNotificationsAsync() {
  let token = null;

  try {
    const isEnabled = await getNotificationSettings();
    if (!isEnabled) {
      return null;
    }

    // 1. Check if running inside Expo Go client
    // Remote push notifications are removed from Expo Go since SDK 53.
    // They work seamlessly in standalone Android APK / Development build.
    const isExpoGo =
      Constants.appOwnership === 'expo' ||
      Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

    if (isExpoGo) {
      return null;
    }

    // 2. Android Notification Channels
    await setupNotificationChannelsAsync();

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

    // 3. Get Expo push token with EAS Project ID (safely isolated so FCM absence never crashes the app)
    try {
      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId || 'd8fc8090-18e8-4f2c-9779-983df65c9439';
      const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
      token = tokenData?.data;
      console.log('[Mistri_Q Expo Push Token]:', token);

      // Cache token persistently
      if (token) {
        await AsyncStorage.setItem('@mistriq_expo_push_token', token).catch(() => {});
      }

      // 4. Save token to backend for the logged-in user
      if (token) {
        await apiRequest('/api/auth/push-token', {
          method: 'POST',
          body: JSON.stringify({ pushToken: token }),
        }).catch(() => {});
      }
    } catch (pushTokenErr) {
      console.log('[Push Token Notice]: FCM/GoogleServices not configured yet. Local notifications active.');
    }
  } catch (error) {
    console.log('[Push Notification Registration]:', error?.message);
  }

  return token;
}

export async function syncPushTokenToBackend() {
  try {
    const token = await AsyncStorage.getItem('@mistriq_expo_push_token');
    if (token) {
      await apiRequest('/api/auth/push-token', {
        method: 'POST',
        body: JSON.stringify({ pushToken: token }),
      }).catch(() => {});
    }
  } catch (e) {
    // silent
  }
}
