/**
 * @typedef {Object} Location
 * @property {number} lat
 * @property {number} lng
 * @property {string} [address]
 */

/**
 * @typedef {Object} User
 * @property {string} _id
 * @property {string} name
 * @property {string} phone
 * @property {string} [email]
 * @property {'passenger'|'driver'|'admin'} role
 * @property {string} [profilePhoto]
 * @property {Location} [homeLocation]
 * @property {number} [pickupRadiusKm]
 * @property {{name: string, phone: string}} [emergencyContact]
 * @property {'ne'|'en'} language
 * @property {boolean} isActive
 * @property {boolean} isVerified
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Driver
 * @property {string} _id
 * @property {string} userId
 * @property {boolean} isOnline
 * @property {Location} currentLocation
 * @property {'bike'|'scooty'|'electric'} vehicleType
 * @property {string} vehiclePlate
 * @property {string} vehicleModel
 * @property {number} vehicleYear
 * @property {number} vehicleCC
 * @property {string} vehicleColour
 * @property {'pending'|'verified'|'rejected'} kycStatus
 * @property {number} rating
 * @property {number} totalTrips
 * @property {'bronze'|'silver'|'gold'|'platinum'} rewardTier
 * @property {number} rewardPoints
 * @property {number} commissionRate
 * @property {boolean} isAvailable
 */

/**
 * @typedef {Object} Trip
 * @property {string} _id
 * @property {string} passengerId
 * @property {string} [driverId]
 * @property {'bike'|'scooty'|'electric'} rideType
 * @property {Location} pickup
 * @property {Location} destination
 * @property {string} [routePolyline]
 * @property {number} distanceKm
 * @property {number} durationMinutes
 * @property {number} baseFare
 * @property {number} distanceFare
 * @property {number} platformFee
 * @property {number} surgeMultiplier
 * @property {number} totalFare
 * @property {number} [discountAmount]
 * @property {number} finalFare
 * @property {'esewa'|'khalti'|'cash'} paymentMethod
 * @property {'pending'|'held'|'released'|'refunded'} paymentStatus
 * @property {'requested'|'searching'|'matched'|'driver_arriving'|'otp_verified'|'in_progress'|'completed'|'cancelled'} status
 * @property {string} boardingOtp
 * @property {number} [passengerRating]
 * @property {number} [driverRating]
 */

/**
 * @typedef {Object} Payment
 * @property {string} _id
 * @property {string} tripId
 * @property {number} amount
 * @property {number} commissionAmt
 * @property {number} driverPayout
 * @property {'esewa'|'khalti'|'cash'} gateway
 * @property {string} [gatewayRef]
 * @property {'initiated'|'held'|'released'|'refunded'|'failed'} status
 */

/**
 * @typedef {Object} Rating
 * @property {string} _id
 * @property {string} tripId
 * @property {string} targetUserId
 * @property {number} stars
 * @property {string} [comment]
 */

/**
 * @typedef {Object} Reward
 * @property {string} _id
 * @property {string} userId
 * @property {number} points
 * @property {'bronze'|'silver'|'gold'|'platinum'} tier
 * @property {string} description
 * @property {string} createdAt
 */

/**
 * @typedef {Object} FareEstimate
 * @property {number} distanceKm
 * @property {number} durationMin
 * @property {number} fare
 * @property {number} surgeMultiplier
 * @property {{base: number, distance: number, platformFee: number, surge: number}} breakdown
 */

export {};
