const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { getDbStatus } = require('./config/db');
const { isRedisFallback } = require('./config/redis');
const { generalLimiter } = require('./middleware/rateLimit.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const rideRoutes = require('./routes/ride.routes');
const driverRoutes = require('./routes/driver.routes');
const paymentRoutes = require('./routes/payment.routes');
const kycRoutes = require('./routes/kyc.routes');
const safetyRoutes = require('./routes/safety.routes');
const ratingRoutes = require('./routes/rating.routes');
const rewardsRoutes = require('./routes/rewards.routes');
const adminRoutes = require('./routes/admin.routes');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(generalLimiter);

  app.get('/health', (_req, res) => {
    const db = getDbStatus();
    res.json({
      status: 'ok',
      service: 'sawari-sathi-backend',
      timestamp: new Date().toISOString(),
      dependencies: {
        mongodb: db.connected ? 'connected' : 'degraded',
        redis: isRedisFallback() ? 'memory-fallback' : 'connected',
      },
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/rides', rideRoutes);
  app.use('/api/drivers', driverRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/kyc', kycRoutes);
  app.use('/api/safety', safetyRoutes);
  app.use('/api/ratings', ratingRoutes);
  app.use('/api/rewards', rewardsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
