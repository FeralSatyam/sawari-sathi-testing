const Driver = require('../models/Driver.model');
const { haversineDistanceKm } = require('../utils/geoUtils');
const logger = require('../utils/logger');

async function findNearestDrivers(pickupLat, pickupLng, rideType, radiusKm = 5) {
  const query = {
    isOnline: true,
    isAvailable: true,
    kycStatus: 'verified',
    currentLocation: {
      $near: {
        $geometry: { type: 'Point', coordinates: [pickupLng, pickupLat] },
        $maxDistance: radiusKm * 1000,
      },
    },
  };

  if (rideType) {
    query.vehicleType = rideType;
  }

  try {
    const drivers = await Driver.find(query).limit(10).populate('userId', 'name phone profilePhoto');
    return drivers.map((d) => ({
      driver: d,
      distanceKm: haversineDistanceKm(
        pickupLat,
        pickupLng,
        d.currentLocation.coordinates[1],
        d.currentLocation.coordinates[0]
      ),
    }));
  } catch (err) {
    logger.warn(`Driver matching query failed: ${err.message}`);
    const fallback = await Driver.find({
      isOnline: true,
      isAvailable: true,
      kycStatus: 'verified',
      ...(rideType ? { vehicleType: rideType } : {}),
    })
      .limit(10)
      .populate('userId', 'name phone profilePhoto');

    return fallback
      .map((d) => ({
        driver: d,
        distanceKm: haversineDistanceKm(
          pickupLat,
          pickupLng,
          d.currentLocation?.coordinates?.[1] || pickupLat,
          d.currentLocation?.coordinates?.[0] || pickupLng
        ),
      }))
      .filter((d) => d.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }
}

async function findNearbyDrivers(lat, lng, radiusKm = 5) {
  const results = await findNearestDrivers(lat, lng, null, radiusKm);
  return results.map(({ driver, distanceKm }) => ({
    driverId: driver._id,
    lat: driver.currentLocation.coordinates[1],
    lng: driver.currentLocation.coordinates[0],
    rating: driver.rating,
    vehicleType: driver.vehicleType,
    name: driver.userId?.name,
    distanceKm: Math.round(distanceKm * 10) / 10,
  }));
}

async function markDriverUnavailable(driverId) {
  await Driver.findByIdAndUpdate(driverId, { isAvailable: false });
}

async function markDriverAvailable(driverId) {
  await Driver.findByIdAndUpdate(driverId, { isAvailable: true, lastActiveAt: new Date() });
}

module.exports = {
  findNearestDrivers,
  findNearbyDrivers,
  markDriverUnavailable,
  markDriverAvailable,
};
