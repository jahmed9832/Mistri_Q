// Firebase Phone Auth Service for sending real SMS via Google Firebase
// Powered by Google Firebase Identity Toolkit (10,000 Free Phone SMS/month)

const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyCSTkRDKg_vwzawyoTy_TuAc90kp04drd4';

export const formatBdPhoneToE164 = (phoneStr) => {
  if (!phoneStr) return null;
  const digits = String(phoneStr).replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('01')) {
    return `+88${digits}`;
  }
  if (digits.length === 13 && digits.startsWith('8801')) {
    return `+${digits}`;
  }
  if (digits.length === 10 && digits.startsWith('1')) {
    return `+880${digits}`;
  }
  return `+${digits}`;
};

export const sendFirebasePhoneOtp = async (phoneStr) => {
  const e164Phone = formatBdPhoneToE164(phoneStr);
  if (!e164Phone) {
    throw new Error('সঠিক মোবাইল নম্বর প্রদান করুন।');
  }

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=${FIREBASE_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber: e164Phone }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('[Firebase Phone Auth Error]', data.error);
    const errMsg = data.error?.message || 'Firebase SMS পাঠাতে ব্যর্থ হয়েছে।';
    throw new Error(errMsg);
  }

  console.log(`[Firebase Phone Auth] Real SMS sent to ${e164Phone}, session: ${data.sessionInfo?.slice(0, 15)}...`);
  return {
    sessionInfo: data.sessionInfo,
    e164Phone,
  };
};

export const verifyFirebasePhoneOtp = async (sessionInfo, code) => {
  if (!sessionInfo || !code) {
    throw new Error('সেশন এবং OTP কোড প্রয়োজন।');
  }

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPhoneNumber?key=${FIREBASE_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionInfo,
      code: String(code).trim(),
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('[Firebase Phone Auth Verify Error]', data.error);
    const msg = data.error?.message || 'ভুল বা মেয়াদোত্তীর্ণ OTP কোড।';
    if (msg.includes('INVALID_CODE') || msg.includes('SESSION_EXPIRED')) {
      throw new Error('ভুল বা মেয়াদোত্তীর্ণ OTP কোড। অনুগ্রহ করে সঠিক কোড দিন অথবা পুনরায় চেষ্টা করুন।');
    }
    throw new Error(msg);
  }

  return {
    success: true,
    phoneNumber: data.phoneNumber,
    idToken: data.idToken,
  };
};
