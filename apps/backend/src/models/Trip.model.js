const { mongoose } = require('../config/db');

const locationSchema = new mongoose.Schema(
  {
    address: { type: String },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    passengerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', index: true },
    rideType: { type: String, enum: ['bike', 'scooty', 'electric'], required: true },
    pickup: { type: locationSchema, required: true },
    destination: { type: locationSchema, required: true },
    routePolyline: { type: String },
    distanceKm: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    baseFare: { type: Number, required: true },
    distanceFare: { type: Number, required: true },
    platformFee: { type: Number, required: true },
    surgeMultiplier: { type: Number, default: 1.0 },
    totalFare: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    finalFare: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['esewa', 'khalti', 'cash'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'held', 'released', 'refunded'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: [
        'requested',
        'searching',
        'matched',
        'driver_arriving',
        'otp_verified',
        'in_progress',
        'completed',
        'cancelled',
      ],
      default: 'requested',
      index: true,
    },
    boardingOtp: { type: String, required: true },
    cancelReason: { type: String },
    cancelledBy: { type: String, enum: ['passenger', 'driver', 'system'] },
    passengerRating: { type: Number, min: 1, max: 5 },
    driverRating: { type: Number, min: 1, max: 5 },
    cancellationFee: { type: Number, default: 0 },
  },
  { timestamps: true }
);

tripSchema.index({ createdAt: -1 });

module.exports = mongoose.models.Trip || mongoose.model('Trip', tripSchema);
