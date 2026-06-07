const { requireDb } = require('../config/db');
const Dispute = require('../models/Dispute.model');
const Driver = require('../models/Driver.model');
const User = require('../models/User.model');
const Trip = require('../models/Trip.model');
const { notifyUser } = require('../services/notification.service');
const { success, paginated, error } = require('../utils/response');

async function getStats(req, res, next) {
  try {
    requireDb();
    const [users, drivers, trips, openDisputes] = await Promise.all([
      User.countDocuments(),
      Driver.countDocuments(),
      Trip.countDocuments(),
      Dispute.countDocuments({ status: 'open' }),
    ]);

    const completedTrips = await Trip.countDocuments({ status: 'completed' });
    const activeDrivers = await Driver.countDocuments({ isOnline: true });

    return success(res, {
      users,
      drivers,
      trips,
      completedTrips,
      activeDrivers,
      openDisputes,
    });
  } catch (err) {
    return next(err);
  }
}

async function listDisputes(req, res, next) {
  try {
    requireDb();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;
    const status = req.query.status;

    const filter = status ? { status } : {};
    const [disputes, total] = await Promise.all([
      Dispute.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('tripId reporterId', 'name phone'),
      Dispute.countDocuments(filter),
    ]);

    return paginated(res, { disputes }, { total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return next(err);
  }
}

async function resolveDispute(req, res, next) {
  try {
    requireDb();
    const { status, adminNotes } = req.body;
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return error(res, 'Dispute not found', 404);

    dispute.status = status || 'resolved';
    dispute.adminNotes = adminNotes;
    dispute.resolvedAt = new Date();
    await dispute.save();

    const reporter = await User.findById(dispute.reporterId);
    if (reporter) {
      await notifyUser(reporter, 'Dispute Update', `Your dispute status: ${dispute.status}`, {
        type: 'dispute_update',
        disputeId: dispute._id.toString(),
      });
    }

    return success(res, { dispute });
  } catch (err) {
    return next(err);
  }
}

async function listPendingKyc(req, res, next) {
  try {
    requireDb();
    const drivers = await Driver.find({ kycStatus: 'pending' })
      .populate('userId', 'name phone')
      .sort({ updatedAt: -1 });
    return success(res, { drivers });
  } catch (err) {
    return next(err);
  }
}

async function updateKycStatus(req, res, next) {
  try {
    requireDb();
    const { status } = req.body;
    const driver = await Driver.findById(req.params.id).populate('userId');
    if (!driver) return error(res, 'Driver not found', 404);

    driver.kycStatus = status;
    if (status === 'verified') {
      driver.isAvailable = true;
    }
    await driver.save();

    if (driver.userId) {
      await notifyUser(
        driver.userId,
        'KYC Update',
        `Your KYC status is now: ${status}`,
        { type: 'kyc_update', status }
      );
    }

    return success(res, { driver });
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    requireDb();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    return paginated(res, { users }, { total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getStats,
  listDisputes,
  resolveDispute,
  listPendingKyc,
  updateKycStatus,
  listUsers,
};
