const { mongoose } = require('../config/db');

const kycDocumentsSchema = new mongoose.Schema(
  {
    nid: { type: String },
    licence: { type: String },
    bluebook: { type: String },
    vehiclePhoto: { type: String },
  },
  { _id: false }
);

const driverSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    isOnline: { type: Boolean, default: false },
    currentLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [85.324, 27.7172] },
    },
    heading: { type: Number, default: 0 },
    vehicleType: { type: String, enum: ['bike', 'scooty', 'electric'], required: true },
    vehiclePlate: { type: String, required: true },
    vehicleModel: { type: String, required: true },
    vehicleYear: { type: Number, required: true },
    vehicleCC: { type: Number },
    vehicleColour: { type: String },
    kycStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    kycDocuments: { type: kycDocumentsSchema, default: () => ({}) },
    rating: { type: Number, default: 5.0, min: 1, max: 5 },
    totalTrips: { type: Number, default: 0 },
    rewardTier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze',
    },
    rewardPoints: { type: Number, default: 0 },
    commissionRate: { type: Number, default: 7.5 },
    isAvailable: { type: Boolean, default: false },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

driverSchema.index({ currentLocation: '2dsphere' });
driverSchema.index({ isOnline: 1, isAvailable: 1 });

module.exports = mongoose.models.Driver || mongoose.model('Driver', driverSchema);
