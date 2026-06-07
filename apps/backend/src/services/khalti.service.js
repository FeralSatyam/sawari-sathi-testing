const axios = require('axios');
const env = require('../config/env');
const logger = require('../utils/logger');

async function initiatePayment(tripId, amount, customerInfo = {}) {
  if (!env.KHALTI_SECRET_KEY) {
    logger.warn('[DEV] Khalti secret not configured. Returning mock payment URL.');
    const pidx = `dev-pidx-${tripId}-${Date.now()}`;
    return {
      pidx,
      payment_url: `${env.APP_URL}/api/payments/khalti/mock-checkout?pidx=${pidx}&amount=${amount}`,
    };
  }

  try {
    const response = await axios.post(
      `${env.KHALTI_API_URL}/epayment/initiate/`,
      {
        return_url: `${env.APP_URL}/api/payments/khalti/return`,
        website_url: env.APP_URL,
        amount: Math.round(amount * 100),
        purchase_order_id: tripId,
        purchase_order_name: `Sawari Sathi Trip ${tripId}`,
        customer_info: customerInfo,
      },
      {
        headers: {
          Authorization: `Key ${env.KHALTI_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    return {
      pidx: response.data.pidx,
      payment_url: response.data.payment_url,
    };
  } catch (err) {
    logger.warn(`Khalti initiate failed: ${err.message}`);
    throw new Error('Failed to initiate Khalti payment');
  }
}

async function verifyPayment(pidx) {
  if (!env.KHALTI_SECRET_KEY) {
    logger.warn('[DEV] Khalti secret not configured. Simulating successful verification.');
    return { verified: true, pidx, amount: 0, status: 'Completed' };
  }

  try {
    const response = await axios.post(
      `${env.KHALTI_API_URL}/epayment/lookup/`,
      { pidx },
      {
        headers: {
          Authorization: `Key ${env.KHALTI_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    const status = response.data?.status;
    return {
      verified: status === 'Completed' || status === 'complete',
      pidx,
      amount: (response.data?.total_amount || 0) / 100,
      status,
      raw: response.data,
    };
  } catch (err) {
    logger.warn(`Khalti lookup failed: ${err.message}`);
    return { verified: false, pidx, error: err.message };
  }
}

module.exports = { initiatePayment, verifyPayment };
