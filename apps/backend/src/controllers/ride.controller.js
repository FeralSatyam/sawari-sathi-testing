const { requireDb } = require('../config/db');
const Trip = require('../models/Trip.model');
const User = require('../models/User.model');
const Driver = require('../models/Driver.model');
const { generateOtp } = require('../services/otp.service');
const { estimateFare } = require('../services/fare.service');
const { getDistanceAndDuration, getRoutePolyline } = require('../services/maps.service');
const {
  findNearestDrivers,
  findNearbyDrivers,
  markDriverUnavailable,
  markDriverAvailable,
} = require('../services/matching.service');
const { success, paginated, error } = require('../utils/response');

const searchTimeouts = new Map();
const SEARCH_TIMEOUT_MS = 3 * 60 * 1000;

function getIo(req) {
  return req.app.get('io');
}

function emitToDriver(io, driverId, event, data) {
  if (!io || !driverId) return;
  io.to(`driver:${driverId}`).emit(event, data);
}

function emitToUser(io, userId, event, data) {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit(event, data);
}

async function notifyNextDriver(io, trip, excludedDriverIds = []) {
  const drivers = await findNearestDrivers(
    trip.pickup.lat,
    trip.pickup.lng,
    trip.rideType,
    5
  );

  const candidate = drivers.find(
    ({ driver }) => !excludedDriverIds.includes(driver._id.toString())
  );

  if (!candidate) return null;

  await markDriverUnavailable(candidate.driver._id);
  emitToDriver(io, candidate.driver._id, 'incoming_request', {
    tripId: trip._id,
    pickup: trip.pickup,
    destination: trip.destination,
    fare: trip.finalFare,
    rideType: trip.rideType,
    distanceKm: trip.distanceKm,
    eta: trip.durationMinutes,
  });

  return candidate.driver;
}

function clearSearchTimeout(tripId) {
  const timeout = searchTimeouts.get(tripId.toString());
  if (timeout) {
    clearTimeout(timeout);
    searchTimeouts.delete(tripId.toString());
  }
}

function startSearchTimeout(io, trip) {
  clearSearchTimeout(trip._id);
  const timeout = setTimeout(async () => {
    try {
      const current = await Trip.findById(trip._id);
      if (!current || current.status !== 'searching') return;

      current.status = 'cancelled';
      current.cancelledBy = 'system';
      current.cancelReason = 'No drivers available';
      await current.save();

      emitToUser(io, current.passengerId, 'search_timeout', {
        tripId: current._id,
        message: 'No drivers available',
      });
    } catch (err) {
      // logged by error middleware if unhandled
    } finally {
      searchTimeouts.delete(trip._id.toString());
    }
  }, SEARCH_TIMEOUT_MS);

  searchTimeouts.set(trip._id.toString(), timeout);
}

async function requestRide(req, res, next) {
  try {
    requireDb();
    const io = getIo(req);
    const { pickup, destination, rideType, paymentMethod } = req.body;

    const { distanceKm, durationMinutes } = await getDistanceAndDuration(
      pickup.lat,
      pickup.lng,
      destination.lat,
      destination.lng
    );

    const fareData = await estimateFare(
      distanceKm,
      durationMinutes,
      rideType,
      pickup.lat,
      pickup.lng
    );

    const routePolyline = await getRoutePolyline(
      pickup.lat,
      pickup.lng,
      destination.lat,
      destination.lng
    );

    const boardingOtp = generateOtp();

    const trip = await Trip.create({
      passengerId: req.userId,
      rideType,
      pickup,
      destination,
      routePolyline,
      distanceKm,
      durationMinutes,
      baseFare: fareData.baseFare,
      distanceFare: fareData.distanceFare,
      platformFee: fareData.platformFee,
      surgeMultiplier: fareData.surgeMultiplier,
      totalFare: fareData.totalFare,
      finalFare: fareData.finalFare,
      paymentMethod,
      status: 'searching',
      boardingOtp,
    });

    await notifyNextDriver(io, trip);
    startSearchTimeout(io, trip);

    return success(
      res,
      {
        tripId: trip._id,
        fare: trip.finalFare,
        boardingOtp: trip.boardingOtp,
        eta: trip.durationMinutes,
      },
      'Ride requested',
      201
    );
  } catch (err) {
    return next(err);
  }
}

async function fareEstimate(req, res, next) {
  try {
    const {
      origin_lat: originLat,
      origin_lng: originLng,
      dest_lat: destLat,
      dest_lng: destLng,
      rideType,
    } = req.query;

    const { distanceKm, durationMinutes } = await getDistanceAndDuration(
      parseFloat(originLat),
      parseFloat(originLng),
      parseFloat(destLat),
      parseFloat(destLng)
    );

    const result = await estimateFare(
      distanceKm,
      durationMinutes,
      rideType,
      parseFloat(originLat),
      parseFloat(originLng)
    );

    return success(res, result);
  } catch (err) {
    return next(err);
  }
}

async function nearbyDrivers(req, res, next) {
  try {
    requireDb();
    const { lat, lng } = req.query;
    const drivers = await findNearbyDrivers(parseFloat(lat), parseFloat(lng), 5);
    return success(res, drivers);
  } catch (err) {
    return next(err);
  }
}

async function acceptRide(req, res, next) {
  try {
    requireDb();
    const io = getIo(req);
    const trip = await Trip.findById(req.params.id);

    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.status !== 'searching') return error(res, 'Trip is no longer available', 400);
    if (!req.driver) return error(res, 'Driver profile required', 403);

    trip.status = 'matched';
    trip.driverId = req.driver._id;
    await trip.save();

    clearSearchTimeout(trip._id);
    await markDriverUnavailable(req.driver._id);

    const passenger = await User.findById(trip.passengerId);
    emitToUser(io, trip.passengerId, 'driver_matched', {
      tripId: trip._id,
      driver: {
        driverId: req.driver._id,
        name: req.user.name,
        rating: req.driver.rating,
        vehicleType: req.driver.vehicleType,
        vehicleModel: req.driver.vehicleModel,
        vehiclePlate: req.driver.vehiclePlate,
        phone: req.user.phone,
      },
    });

    return success(res, {
      trip,
      passengerDetails: passenger?.toPublicJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

async function declineRide(req, res, next) {
  try {
    requireDb();
    const io = getIo(req);
    const trip = await Trip.findById(req.params.id);

    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.status !== 'searching') return error(res, 'Trip cannot be declined', 400);

    if (req.driver) {
      await markDriverAvailable(req.driver._id);
    }

    const excluded = req.driver ? [req.driver._id.toString()] : [];
    await notifyNextDriver(io, trip, excluded);

    return success(res, { success: true });
  } catch (err) {
    return next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    requireDb();
    const io = getIo(req);
    const { status } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.driverId?.toString() !== req.driverId) {
      return error(res, 'Not authorized for this trip', 403);
    }

    trip.status = status;
    await trip.save();

    emitToUser(io, trip.passengerId, 'ride_status_update', { tripId: trip._id, status });
    if (trip.driverId) {
      emitToDriver(io, trip.driverId, 'ride_status_update', { tripId: trip._id, status });
    }

    return success(res, { trip });
  } catch (err) {
    return next(err);
  }
}

async function verifyBoardingOtp(req, res, next) {
  try {
    requireDb();
    const { otp } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.driverId?.toString() !== req.driverId) {
      return error(res, 'Not authorized for this trip', 403);
    }
    if (trip.boardingOtp !== otp) {
      return error(res, 'Invalid OTP', 400);
    }

    trip.status = 'in_progress';
    await trip.save();

    const io = getIo(req);
    emitToUser(io, trip.passengerId, 'ride_status_update', {
      tripId: trip._id,
      status: 'in_progress',
    });

    return success(res, { success: true, trip });
  } catch (err) {
    return next(err);
  }
}

async function cancelRide(req, res, next) {
  try {
    requireDb();
    const io = getIo(req);
    const { reason } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) return error(res, 'Trip not found', 404);

    const isPassenger = trip.passengerId.toString() === req.userId;
    const isAssignedDriver = trip.driverId?.toString() === req.driverId;

    if (!isPassenger && !isAssignedDriver) {
      return error(res, 'Not authorized to cancel this trip', 403);
    }

    if (['completed', 'cancelled'].includes(trip.status)) {
      return error(res, 'Trip cannot be cancelled', 400);
    }

    let cancellationFee = 0;
    let refundStatus = 'not_applicable';

    if (isPassenger && ['matched', 'driver_arriving', 'otp_verified', 'in_progress'].includes(trip.status)) {
      cancellationFee = 50;
      refundStatus = trip.paymentStatus === 'held' ? 'partial_refund_pending' : 'fee_applied';
    }

    trip.status = 'cancelled';
    trip.cancelReason = reason || 'Cancelled by user';
    trip.cancelledBy = isPassenger ? 'passenger' : 'driver';
    trip.cancellationFee = cancellationFee;
    if (trip.paymentStatus === 'held') {
      trip.paymentStatus = 'refunded';
      refundStatus = 'refund_initiated';
    }

    await trip.save();
    clearSearchTimeout(trip._id);

    if (trip.driverId) {
      await markDriverAvailable(trip.driverId);
      emitToDriver(io, trip.driverId, 'ride_cancelled', { tripId: trip._id });
    }
    emitToUser(io, trip.passengerId, 'ride_cancelled', { tripId: trip._id });

    return success(res, { success: true, refundStatus, cancellationFee });
  } catch (err) {
    return next(err);
  }
}

async function getHistory(req, res, next) {
  try {
    requireDb();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { passengerId: req.userId };
    const [trips, total] = await Promise.all([
      Trip.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('driverId'),
      Trip.countDocuments(filter),
    ]);

    return paginated(
      res,
      { trips },
      { total, page, limit, totalPages: Math.ceil(total / limit) }
    );
  } catch (err) {
    return next(err);
  }
}

async function getTripStatus(req, res, next) {
  try {
    requireDb();
    const trip = await Trip.findById(req.params.id)
      .populate('driverId')
      .populate('passengerId', 'name phone profilePhoto');

    if (!trip) return error(res, 'Trip not found', 404);

    const isParty =
      trip.passengerId._id?.toString() === req.userId ||
      trip.passengerId.toString() === req.userId ||
      trip.driverId?.userId?.toString() === req.userId ||
      trip.driverId?._id?.toString() === req.driverId;

    if (!isParty && req.user.role !== 'admin') {
      return error(res, 'Not authorized', 403);
    }

    return success(res, { trip });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  requestRide,
  fareEstimate,
  nearbyDrivers,
  acceptRide,
  declineRide,
  updateStatus,
  verifyBoardingOtp,
  cancelRide,
  getHistory,
  getTripStatus,
  notifyNextDriver,
  clearSearchTimeout,
};
