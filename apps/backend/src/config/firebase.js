const admin = require('firebase-admin');
const env = require('./env');
const logger = require('../utils/logger');

let initialized = false;

function initFirebase() {
  if (initialized) return admin;

  const hasServiceAccount =
    env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY;

  if (!hasServiceAccount) {
    logger.warn(
      'Firebase credentials not configured. Push notifications will be logged only in development.'
    );
    return null;
  }

  try {
    const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    });
    initialized = true;
    logger.info('Firebase Admin initialized');
    return admin;
  } catch (err) {
    logger.warn(`Firebase initialization failed: ${err.message}`);
    return null;
  }
}

function getFirebaseAdmin() {
  return initialized ? admin : null;
}

module.exports = { initFirebase, getFirebaseAdmin };
