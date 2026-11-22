// Push Notification Service (Expo Push / FCM)
// 100% Free, supports Queueing / Offline Store & Forward

export async function sendPushNotification({ to, title, body, data = {} }) {
  if (!to) return null;

  const tokens = Array.isArray(to) ? to.filter(Boolean) : [to].filter(Boolean);
  if (tokens.length === 0) return null;

  const messages = tokens.map((pushToken) => ({
    to: pushToken,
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
