const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User.model');
const Driver = require('../models/Driver.model');
const { registerRideSocket } = require('./rideSocket');
const { registerLocationSocket } = require('./locationSocket');
const logger = require('../utils/logger');

function initSockets(httpServer, app) {
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  app.set('io', io);

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

      try {
        const user = await User.findById(decoded.userId);
        if (!user || !user.isActive) {
          return next(new Error('Invalid user'));
        }

        socket.userId = user._id.toString();
        socket.userRole = user.role;

        if (user.role === 'driver') {
          const driver = await Driver.findOne({ userId: user._id });
          if (driver) {
            socket.driverId = driver._id.toString();
          }
        }
      } catch (dbErr) {
        logger.warn(`Socket auth DB lookup failed: ${dbErr.message}. Using JWT claims only.`);
        socket.userId = decoded.userId;
        socket.userRole = decoded.role || 'passenger';
      }

      return next();
    } catch (err) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    logger.debug(`Socket connected: ${socket.id} user:${socket.userId}`);

    socket.join(`user:${socket.userId}`);
    if (socket.driverId) {
      socket.join(`driver:${socket.driverId}`);
    }

    registerRideSocket(io, socket);
    registerLocationSocket(io, socket);

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

module.exports = { initSockets };
