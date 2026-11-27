// Push Notification Service (Expo Push / FCM)
// 100% Free, supports Queueing / Offline Store & Forward

export async function sendPushNotification({ to, pushToken, title, body, data = {} }) {
  const rawTarget = to || pushToken;
  if (!rawTarget) return null;

  const tokens = (Array.isArray(rawTarget) ? rawTarget : [rawTarget])
    .filter(Boolean)
    .map((t) => (typeof t === 'string' ? t.trim() : t))
    .filter((t) => Boolean(t && typeof t === 'string' && (t.startsWith('ExponentPushToken') || t.startsWith('ExpoPushToken') || t.length > 10)));

  if (tokens.length === 0) return null;

  const messages = tokens.map((token) => ({
    to: token,
    sound: 'default',
    title: title || 'Mistri_Q',
    body: body || '',
    data: data,
    priority: 'high',
    channelId: 'mistriq-bookings',
    badge: 1,
    _displayInForeground: true,
  }));

  try {
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    const result = await res.json();
    console.log('[Mistri_Q Push Sent]:', result);
    return result;
  } catch (error) {
    console.error('[Mistri_Q Push Notification Error]:', error.message);
    return null;
  }
}
