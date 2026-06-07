const { createClient } = require('redis');
const env = require('./env');
const logger = require('../utils/logger');

class MemoryRedis {
  constructor() {
    this.store = new Map();
    this.timers = new Map();
    this.isOpen = true;
  }

  async connect() {
    this.isOpen = true;
    return this;
  }

  async quit() {
    this.isOpen = false;
    this.store.clear();
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }

  _setExpiry(key, seconds) {
    if (this.timers.has(key)) clearTimeout(this.timers.get(key));
    const timer = setTimeout(() => {
      this.store.delete(key);
      this.timers.delete(key);
    }, seconds * 1000);
    this.timers.set(key, timer);
  }

  async set(key, value, options = {}) {
    this.store.set(key, value);
    if (options.EX) this._setExpiry(key, options.EX);
    return 'OK';
  }

  async get(key) {
    return this.store.get(key) ?? null;
  }

  async del(key) {
    const existed = this.store.delete(key);
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
      this.timers.delete(key);
    }
    return existed ? 1 : 0;
  }

  async exists(key) {
    return this.store.has(key) ? 1 : 0;
  }

  async incr(key) {
    const current = parseInt(this.store.get(key) || '0', 10);
    const next = current + 1;
    this.store.set(key, String(next));
    return next;
  }

  async expire(key, seconds) {
    if (!this.store.has(key)) return 0;
    this._setExpiry(key, seconds);
    return 1;
  }
}

let client = null;
let usingFallback = false;

async function connectRedis() {
  if (client) return client;

  const redisClient = createClient({
    url: env.REDIS_URL,
    socket: {
      connectTimeout: 2000,
      reconnectStrategy: () => false,
    },
  });

  redisClient.on('error', () => {
    // Handled during connect; suppress noisy retry logs in dev
  });

  try {
    await Promise.race([
      redisClient.connect(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Redis connection timeout')), 2500)
      ),
    ]);
    client = redisClient;
    usingFallback = false;
    logger.info('Redis connected');
    return client;
  } catch (err) {
    try {
      await redisClient.disconnect();
    } catch {
      // ignore cleanup errors
    }
    logger.warn(
      `Redis unavailable (${err.message}). Using in-memory fallback — OTP and location cache will not persist across restarts.`
    );
    client = new MemoryRedis();
    await client.connect();
    usingFallback = true;
    return client;
  }
}

function getRedisClient() {
  return client;
}

function isRedisFallback() {
  return usingFallback;
}

module.exports = { connectRedis, getRedisClient, isRedisFallback, MemoryRedis };
