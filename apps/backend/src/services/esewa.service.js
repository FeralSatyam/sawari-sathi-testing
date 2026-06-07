const crypto = require('crypto');
const axios = require('axios');
const env = require('../config/env');
const logger = require('../utils/logger');

function generatePaymentId(tripId) {
  return `SS-${tripId}-${Date.now()}`;
}

function buildInitiateParams(tripId, amount) {
  const pid = generatePaymentId(tripId);
  return {
    amt: amount,
    scd: env.ESEWA_MERCHANT_ID || 'EPAYTEST',
    pid,
    su: `${env.APP_URL}/api/payments/esewa/success`,
    fu: `${env.APP_URL}/api/payments/esewa/failure`,
  };
}

async function verifyPayment({ amt, refId, pid }) {
  if (!env.ESEWA_MERCHANT_ID || !env.ESEWA_SECRET_KEY) {
    logger.warn('[DEV] eSewa credentials not configured. Simulating successful verification.');
    return { verified: true, refId: refId || 'dev-ref', pid };
  }

  try {
    const response = await axios.get(env.ESEWA_VERIFY_URL, {
      params: {
        amt,
        rid: refId,
        pid,
        scd: env.ESEWA_MERCHANT_ID,
      },
      timeout: 15000,
    });

    const body = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
    const verified = body.toLowerCase().includes('success') || body.includes('true');
    return { verified, refId, pid, raw: body };
  } catch (err) {
    logger.warn(`eSewa verification failed: ${err.message}`);
    return { verified: false, error: err.message };
  }
}

function signPayload(payload) {
  if (!env.ESEWA_SECRET_KEY) return null;
  return crypto.createHmac('sha256', env.ESEWA_SECRET_KEY).update(JSON.stringify(payload)).digest('base64');
}

module.exports = { buildInitiateParams, verifyPayment, signPayload, generatePaymentId };
