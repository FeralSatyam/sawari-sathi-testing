const { getRedisClient } = require('../config/redis');

const BASE_FARE = { bike: 55, scooty: 60, electric: 50 };
const PER_KM = { bike: 18, scooty: 20, electric: 15 };
const PLATFORM_FEE = 20;
const MAX_SURGE = 2.5;

async function getCurrentSurge(_lat, _lng) {
  const redis = getRedisClient();
  if (!redis) return 1.0;

  try {
    const surge = await redis.get('surge_active');
    if (!surge) return 1.0;
    const multiplier = parseFloat(surge);
    if (Number.isNaN(multiplier)) return 1.0;
    return Math.min(multiplier, MAX_SURGE);
  } catch {
    return 1.0;
  }
}

function calculateFare(distanceKm, rideType, surgeMultiplier = 1.0) {
  const base = BASE_FARE[rideType] || BASE_FARE.bike;
  const perKm = PER_KM[rideType] || PER_KM.bike;
  const distanceCharge = distanceKm * perKm;
  const subtotal = (base + distanceCharge) * surgeMultiplier;
  const total = subtotal + PLATFORM_FEE;

  return {
    baseFare: base,
    distanceFare: Math.ceil(distanceCharge),
    platformFee: PLATFORM_FEE,
    surgeMultiplier,
    totalFare: Math.ceil(subtotal),
    finalFare: Math.ceil(total),
    breakdown: {
      base,
      distance: Math.ceil(distanceCharge),
      platformFee: PLATFORM_FEE,
      surge: surgeMultiplier,
    },
  };
}

async function estimateFare(distanceKm, durationMinutes, rideType, lat, lng) {
  const surgeMultiplier = await getCurrentSurge(lat, lng);
  const fare = calculateFare(distanceKm, rideType, surgeMultiplier);
  return {
    distanceKm,
    durationMin: durationMinutes,
    fare: fare.finalFare,
    surgeMultiplier,
    breakdown: fare.breakdown,
    ...fare,
  };
}

module.exports = {
  BASE_FARE,
  PER_KM,
  PLATFORM_FEE,
  MAX_SURGE,
  getCurrentSurge,
  calculateFare,
  estimateFare,
};
