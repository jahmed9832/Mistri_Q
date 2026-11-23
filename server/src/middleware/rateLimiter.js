// In-memory sliding-window Rate Limiter for serverless & container environments
// Protects endpoints against brute-force attacks, credential stuffing, and OTP flooding.

export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000, // 15 minutes default
  maxRequests = 30,           // max requests per IP in window
  message = 'অতিরিক্ত অনুরোধের কারণে সাময়িকভাবে স্থগিত করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
}) => {
  const ipStore = new Map();

  // Periodic cleanup of stale IPs every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of ipStore.entries()) {
      const valid = timestamps.filter((t) => now - t < windowMs);
      if (valid.length === 0) {
        ipStore.delete(ip);
      } else {
        ipStore.set(ip, valid);
      }
    }
  }, 5 * 60 * 1000);

  return (req, res, next) => {
    try {
      const clientIp =
        req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        req.socket?.remoteAddress ||
        'unknown_ip';

      const now = Date.now();
      const userRequests = (ipStore.get(clientIp) || []).filter((t) => now - t < windowMs);

      if (userRequests.length >= maxRequests) {
        const oldest = userRequests[0];
        const retryAfterSec = Math.ceil((windowMs - (now - oldest)) / 1000);
        res.setHeader('Retry-After', retryAfterSec);
        return res.status(429).json({
          error: true,
          message,
          retryAfterSeconds: retryAfterSec,
        });
      }

      userRequests.push(now);
      ipStore.set(clientIp, userRequests);
      next();
    } catch (e) {
      // In case of error in limiter, don't crash the request
      next();
    }
  };
};

// 1. Auth Rate Limiter: 30 attempts per 15 mins for login / register
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'অতিরিক্ত লগইন বা রেজিস্ট্রেশন চেষ্টার কারণে সাময়িক বিরতি। অনুগ্রহ করে ১৫ মিনিট পর আবার চেষ্টা করুন।',
});

// 2. Sensitive OTP / Password Reset Limiter: 5 attempts per 15 mins
export const otpRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  message: 'অতিরিক্ত OTP বা পাসওয়ার্ড রিসেট চেষ্টার কারণে নিরাপত্তা লক সক্রিয়। অনুগ্রহ করে ১৫ মিনিট পর পুনরায় চেষ্টা করুন।',
});
