const { requireDb } = require('../config/db');
const Reward = require('../models/Reward.model');
const { getRewardSummary } = require('../services/rewards.service');
const { success, paginated } = require('../utils/response');

async function getMyRewards(req, res, next) {
  try {
    requireDb();
    const summary = await getRewardSummary(req.userId);
    return success(res, summary);
  } catch (err) {
    return next(err);
  }
}

async function getRewardHistory(req, res, next) {
  try {
    requireDb();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [rewards, total] = await Promise.all([
      Reward.find({ userId: req.userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Reward.countDocuments({ userId: req.userId }),
    ]);

    return paginated(
      res,
      { rewards },
      { total, page, limit, totalPages: Math.ceil(total / limit) }
    );
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMyRewards, getRewardHistory };
