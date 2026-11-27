// API Service with Async Token Storage and Dynamic Base URL
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_API_URL, PRODUCTION_API_URL, LOCAL_DEV_API_URL } from '../config';

const STORAGE_KEYS = {
  TOKEN: '@mistriq_token',
  USER: '@mistriq_user',
  API_URL: '@mistriq_api_url',
};

let currentBaseUrl = DEFAULT_API_URL;
let isBaseUrlLoaded = false;
let cachedToken = null;
let isTokenLoaded = false;

export async function getBaseUrl() {
  if (isBaseUrlLoaded && currentBaseUrl) return currentBaseUrl;
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.API_URL);
    if (stored) {
      currentBaseUrl = stored;
    } else {
      currentBaseUrl = DEFAULT_API_URL;
    }
  } catch (e) {
    currentBaseUrl = DEFAULT_API_URL;
  }
  isBaseUrlLoaded = true;
  return currentBaseUrl;
}

export async function setBaseUrl(url) {
  currentBaseUrl = (url || DEFAULT_API_URL).replace(/\/$/, '');
  isBaseUrlLoaded = true;
  await AsyncStorage.setItem(STORAGE_KEYS.API_URL, currentBaseUrl);
  return currentBaseUrl;
}

export async function resetToProductionUrl() {
  currentBaseUrl = PRODUCTION_API_URL;
  isBaseUrlLoaded = true;
  await AsyncStorage.setItem(STORAGE_KEYS.API_URL, PRODUCTION_API_URL);
  return currentBaseUrl;
}

export async function getToken() {
  if (isTokenLoaded) return cachedToken;
  try {
    cachedToken = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    isTokenLoaded = true;
    return cachedToken;
  } catch (e) {
    return null;
  }
}

export async function setAuthSession(token, user, mistriProfile = null) {
  cachedToken = token;
  isTokenLoaded = true;
  await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ user, mistriProfile }));
  try {
    const pushToken = await AsyncStorage.getItem('@mistriq_expo_push_token');
    if (pushToken && token) {
      const baseUrl = await getBaseUrl();
      fetch(`${baseUrl}/api/auth/push-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pushToken }),
      }).catch(() => {});
    }
  } catch (e) {
    // silent
  }
}

export async function clearAuthSession() {
  cachedToken = null;
  isTokenLoaded = true;
  await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
  await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  try {
    await AsyncStorage.removeItem('@mistriq_saved_area');
    await AsyncStorage.removeItem('@mistriq_search_history');
    await AsyncStorage.removeItem('@mistriq_recent_searches');
  } catch (e) {
    // silent
  }
}

export async function getStoredSession() {
  try {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    if (token && userStr) {
      const parsed = JSON.parse(userStr);
      return { token, user: parsed.user, mistriProfile: parsed.mistriProfile };
    }
  } catch (e) {
    console.error('Error reading stored session:', e);
  }
  return null;
}

// Universal API request helper
export async function apiRequest(endpoint, options = {}) {
  const baseUrl = await getBaseUrl();
  const token = await getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');
    let data = null;

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err.message);
    if (
      err.message &&
      (err.message.includes('ConnectException') ||
        err.message.includes('fetch failed') ||
        err.message.includes('Network request failed') ||
        err.message.includes('Failed to connect'))
    ) {
      throw new Error(
        `সার্ভার (${baseUrl})-এ সংযোগ পাওয়া যায়নি। কম্পিউটার ও মোবাইল ফোন একই Wi-Fi নেটওয়ার্কে যুক্ত কিনা এবং ব্যাকএন্ড চালু আছে কিনা নিশ্চিত করুন।`
      );
    }
    throw err;
  }
}
