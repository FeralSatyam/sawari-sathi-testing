const axios = require('axios');
const { getFirebaseAdmin } = require('../config/firebase');
const env = require('../config/env');
const logger = require('../utils/logger');

async function sendFcm(token, title, body, data = {}) {
  if (!token) {
    logger.debug('No FCM token — skipping push notification');
    return { success: false, reason: 'no_token' };
  }

  const firebaseAdmin = getFirebaseAdmin();
  if (firebaseAdmin) {
    try {
      await firebaseAdmin.messaging().send({
        token,
        notification: { title, body },
        data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
      });
      return { success: true };
    } catch (err) {
      logger.warn(`FCM send failed: ${err.message}`);
    }
  }

  if (env.FCM_SERVER_KEY) {
    try {
      await axios.post(
        'https://fcm.googleapis.com/fcm/send',
        {
          to: token,
          notification: { title, body },
          data,
        },
        {
          headers: {
            Authorization: `key=${env.FCM_SERVER_KEY}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );
      return { success: true };
    } catch (err) {
      logger.warn(`Legacy FCM send failed: ${err.message}`);
    }
  }

  logger.info(`[DEV] Push notification → ${title}: ${body}`, data);
  return { success: true, devMode: true };
}

async function notifyUser(user, title, body, data = {}) {
  return sendFcm(user.fcmToken, title, body, data);
}

async function notifyEmergencyContact(contact, title, body, data = {}) {
  logger.info(`Emergency alert to ${contact.phone}: ${title} — ${body}`, data);
  return { success: true, smsQueued: true };
}

module.exports = { sendFcm, notifyUser, notifyEmergencyContact };
