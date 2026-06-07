const axios = require('axios');
const env = require('../config/env');
const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

const OTP_TTL = 300;
const OTP_PREFIX = 'otp:';

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function storeOtp(phone, otp) {
  const redis = getRedisClient();
  if (!redis) throw new Error('Cache service unavailable');
  await redis.set(`${OTP_PREFIX}${phone}`, otp, { EX: OTP_TTL });
}

async function verifyOtp(phone, otp) {
  const redis = getRedisClient();
  if (!redis) throw new Error('Cache service unavailable');

  const stored = await redis.get(`${OTP_PREFIX}${phone}`);
  if (!stored || stored !== otp) {
    return false;
  }
  await redis.del(`${OTP_PREFIX}${phone}`);
  return true;
}

async function sendOtp(phone, otp) {
  const message = `Your Sawari Sathi OTP is ${otp}. Valid for 5 minutes. Do not share this code.`;

  if (!env.SPARROW_SMS_TOKEN) {
    logger.warn(`[DEV] Sparrow SMS not configured. OTP for ${phone}: ${otp}`);
    return { success: true, messageId: 'dev-mode', devOtp: env.NODE_ENV !== 'production' ? otp : undefined };
  }

  try {
    const response = await axios.post(
      'https://apisms.sparrowsms.com/v2/sms/',
      {
        from: env.SPARROW_SMS_FROM,
        to: phone.startsWith('+') ? phone : `+977${phone}`,
        text: message,
      },
      {
        headers: {
          Authorization: `Token ${env.SPARROW_SMS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    return {
      success: true,
      messageId: response.data?.id || response.data?.message_id || 'sent',
    };
  } catch (err) {
    logger.warn(`Sparrow SMS failed: ${err.message}. OTP stored in cache for ${phone}.`);
    if (env.NODE_ENV === 'development') {
      logger.warn(`[DEV FALLBACK] OTP for ${phone}: ${otp}`);
      return { success: true, messageId: 'fallback-dev', devOtp: otp };
    }
    throw new Error('Failed to send OTP. Please try again.');
  }
}

module.exports = {
  generateOtp,
  storeOtp,
  verifyOtp,
  sendOtp,
  OTP_TTL,
};
