const Driver = require('../models/Driver.model');
const Reward = require('../models/Reward.model');
const { notifyUser } = require('./notification.service');
const User = require('../models/User.model');

const TIER_THRESHOLDS = { silver: 50, gold: 150, platinum: 300 };
const POINTS_PER_RIDE = 10;
const BONUS_5_STAR = 5;

const COMMISSION_RATES = {
  bronze: 7.5,
  silver: 7.0,
  gold: 6.5,
  platinum: 6.0,
};

function calculateTier(totalTrips) {
  if (totalTrips >= TIER_THRESHOLDS.platinum) return 'platinum';
  if (totalTrips >= TIER_THRESHOLDS.gold) return 'gold';
  if (totalTrips >= TIER_THRESHOLDS.silver) return 'silver';
  return 'bronze';
}

function getCommissionRate(tier) {
  return COMMISSION_RATES[tier] || COMMISSION_RATES.bronze;
}

async function awardPoints(userId, points, description, tripId = null) {
  const driver = await Driver.findOne({ userId });
  if (!driver) return null;

  const previousTier = driver.rewardTier;
  driver.rewardPoints += points;
  driver.totalTrips += tripId ? 1 : 0;
  const newTier = calculateTier(driver.totalTrips);
  driver.rewardTier = newTier;
  driver.commissionRate = getCommissionRate(newTier);
  await driver.save();

  await Reward.create({
    userId,
    points,
    tier: newTier,
    description,
    tripId,
  });

  if (newTier !== previousTier) {
    const user = await User.findById(userId);
    if (user) {
      await notifyUser(
        user,
        'Tier Upgrade! 🎉',
        `Congrats! You've reached ${newTier} tier.`,
        { type: 'tier_upgrade', tier: newTier }
      );
    }
  }

  return { driver, previousTier, newTier };
}

async function awardRatingBonus(raterUserId, stars) {
  if (stars === 5) {
    return awardPoints(raterUserId, BONUS_5_STAR, '5-star rating bonus');
  }
  return null;
}

async function getRewardSummary(userId) {
  const driver = await Driver.findOne({ userId });
  if (!driver) {
    return { points: 0, tier: 'bronze', totalTrips: 0, commissionRate: 7.5 };
  }
  return {
    points: driver.rewardPoints,
    tier: driver.rewardTier,
    totalTrips: driver.totalTrips,
    commissionRate: driver.commissionRate,
    nextTier: getNextTierInfo(driver.totalTrips),
  };
}

function getNextTierInfo(totalTrips) {
  if (totalTrips < TIER_THRESHOLDS.silver) {
    return { tier: 'silver', tripsNeeded: TIER_THRESHOLDS.silver - totalTrips };
  }
  if (totalTrips < TIER_THRESHOLDS.gold) {
    return { tier: 'gold', tripsNeeded: TIER_THRESHOLDS.gold - totalTrips };
  }
  if (totalTrips < TIER_THRESHOLDS.platinum) {
    return { tier: 'platinum', tripsNeeded: TIER_THRESHOLDS.platinum - totalTrips };
  }
  return null;
}

module.exports = {
  TIER_THRESHOLDS,
  POINTS_PER_RIDE,
  BONUS_5_STAR,
  calculateTier,
  getCommissionRate,
  awardPoints,
  awardRatingBonus,
  getRewardSummary,
};
