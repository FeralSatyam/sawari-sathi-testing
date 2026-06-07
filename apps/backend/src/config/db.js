const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

let isConnected = false;

async function connectDB() {
  if (isConnected) return mongoose.connection;

  mongoose.connection.on('connected', () => {
    isConnected = true;
    logger.info('MongoDB connected');
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    logger.warn('MongoDB connection error', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    logger.warn('MongoDB disconnected');
  });

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = mongoose.connection.readyState === 1;
    return mongoose.connection;
  } catch (err) {
    isConnected = false;
    logger.warn(
      `MongoDB unavailable (${err.message}). API will run in degraded mode — database operations will fail until connection is restored.`
    );
    return null;
  }
}

function getDbStatus() {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
  };
}

function requireDb() {
  if (!isConnected || mongoose.connection.readyState !== 1) {
    const err = new Error('Database is temporarily unavailable. Please try again later.');
    err.statusCode = 503;
    throw err;
  }
}

module.exports = { connectDB, getDbStatus, requireDb, mongoose };
