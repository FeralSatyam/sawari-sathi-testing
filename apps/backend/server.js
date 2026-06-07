const http = require('http');
const env = require('./src/config/env');
const { connectDB } = require('./src/config/db');
const { connectRedis } = require('./src/config/redis');
const { initFirebase } = require('./src/config/firebase');
const { createApp } = require('./src/app');
const { initSockets } = require('./src/sockets');
const logger = require('./src/utils/logger');

async function startServer() {
  const app = createApp();
  const server = http.createServer(app);

  initSockets(server, app);
  initFirebase();

  await Promise.allSettled([connectDB(), connectRedis()]);

  server.listen(env.PORT, () => {
    logger.info(`Sawari Sathi API running on port ${env.PORT}`);
    logger.info(`Health check: http://localhost:${env.PORT}/health`);
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  logger.error('Failed to start server', err.message);
  process.exit(1);
});
