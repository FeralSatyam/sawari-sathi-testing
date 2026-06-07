const { requireDb } = require('../config/db');
const Trip = require('../models/Trip.model');
const Payment = require('../models/Payment.model');
const Driver = require('../models/Driver.model');
const esewaService = require('../services/esewa.service');
const khaltiService = require('../services/khalti.service');
const { getCommissionRate } = require('../services/rewards.service');
const { success, error } = require('../utils/response');

async function getTripForPayment(tripId, userId) {
  const trip = await Trip.findById(tripId);
  if (!trip) return { error: 'Trip not found', status: 404 };
  if (trip.passengerId.toString() !== userId) {
    return { error: 'Not authorized', status: 403 };
  }
  return { trip };
}

function calculatePayout(trip, driver) {
  const commissionRate = driver ? getCommissionRate(driver.rewardTier) : 7.5;
  const commissionAmt = Math.round((trip.finalFare * commissionRate) / 100);
  const driverPayout = trip.finalFare - commissionAmt;
  return { commissionAmt, driverPayout, commissionRate };
}

async function esewaInitiate(req, res, next) {
  try {
    requireDb();
    const { tripId } = req.body;
    const { trip, error: tripError, status } = await getTripForPayment(tripId, req.userId);
    if (tripError) return error(res, tripError, status);

    const params = esewaService.buildInitiateParams(tripId, trip.finalFare);

    await Payment.findOneAndUpdate(
      { tripId, gateway: 'esewa' },
      {
        tripId,
        amount: trip.finalFare,
        gateway: 'esewa',
        gatewayRef: params.pid,
        status: 'initiated',
      },
      { upsert: true, new: true }
    );

    return success(res, params);
  } catch (err) {
    return next(err);
  }
}

async function esewaVerify(req, res, next) {
  try {
    requireDb();
    const { amt, refId, pid, tripId } = req.body;
    const verification = await esewaService.verifyPayment({ amt, refId, pid });

    if (!verification.verified) {
      return error(res, 'Payment verification failed', 400);
    }

    let payment = await Payment.findOne({ gatewayRef: pid, gateway: 'esewa' });
    if (!payment && tripId) {
      payment = await Payment.findOne({ tripId, gateway: 'esewa' });
    }
    if (!payment) return error(res, 'Payment record not found', 404);

    payment.status = 'held';
    payment.gatewayStatus = 'verified';
    payment.heldAt = new Date();
    payment.gatewayRef = refId || pid;
    await payment.save();

    await Trip.findByIdAndUpdate(payment.tripId, { paymentStatus: 'held' });

    return success(res, { success: true, paymentId: payment._id });
  } catch (err) {
    return next(err);
  }
}

async function esewaRelease(req, res, next) {
  try {
    requireDb();
    const { tripId } = req.params;
    const trip = await Trip.findById(tripId);
    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.status !== 'completed') return error(res, 'Trip not completed', 400);

    const payment = await Payment.findOne({ tripId, gateway: 'esewa' });
    if (!payment) return error(res, 'Payment not found', 404);

    const driver = trip.driverId ? await Driver.findById(trip.driverId) : null;
    const { commissionAmt, driverPayout } = calculatePayout(trip, driver);

    payment.status = 'released';
    payment.commissionAmt = commissionAmt;
    payment.driverPayout = driverPayout;
    payment.releasedAt = new Date();
    await payment.save();

    await Trip.findByIdAndUpdate(tripId, { paymentStatus: 'released' });

    return success(res, { driverPayout, commission: commissionAmt });
  } catch (err) {
    return next(err);
  }
}

async function khaltiInitiate(req, res, next) {
  try {
    requireDb();
    const { tripId } = req.body;
    const { trip, error: tripError, status } = await getTripForPayment(tripId, req.userId);
    if (tripError) return error(res, tripError, status);

    const result = await khaltiService.initiatePayment(tripId, trip.finalFare, {
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
    });

    await Payment.findOneAndUpdate(
      { tripId, gateway: 'khalti' },
      {
        tripId,
        amount: trip.finalFare,
        gateway: 'khalti',
        gatewayRef: result.pidx,
        status: 'initiated',
      },
      { upsert: true, new: true }
    );

    return success(res, result);
  } catch (err) {
    return next(err);
  }
}

async function khaltiVerify(req, res, next) {
  try {
    requireDb();
    const { pidx } = req.body;
    const verification = await khaltiService.verifyPayment(pidx);

    if (!verification.verified) {
      return error(res, 'Payment verification failed', 400);
    }

    const payment = await Payment.findOne({ gatewayRef: pidx, gateway: 'khalti' });
    if (!payment) return error(res, 'Payment record not found', 404);

    payment.status = 'held';
    payment.gatewayStatus = verification.status;
    payment.heldAt = new Date();
    await payment.save();

    await Trip.findByIdAndUpdate(payment.tripId, { paymentStatus: 'held' });

    return success(res, { success: true, paymentId: payment._id });
  } catch (err) {
    return next(err);
  }
}

async function cashConfirm(req, res, next) {
  try {
    requireDb();
    const { tripId } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) return error(res, 'Trip not found', 404);
    if (trip.status !== 'completed') return error(res, 'Trip not completed', 400);

    const driver = trip.driverId ? await Driver.findById(trip.driverId) : null;
    const { commissionAmt, driverPayout } = calculatePayout(trip, driver);

    const payment = await Payment.findOneAndUpdate(
      { tripId, gateway: 'cash' },
      {
        tripId,
        amount: trip.finalFare,
        gateway: 'cash',
        status: 'released',
        commissionAmt,
        driverPayout,
        releasedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    await Trip.findByIdAndUpdate(tripId, { paymentStatus: 'released' });

    return success(res, { success: true, paymentId: payment._id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  esewaInitiate,
  esewaVerify,
  esewaRelease,
  khaltiInitiate,
  khaltiVerify,
  cashConfirm,
};
