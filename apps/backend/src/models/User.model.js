const { mongoose } = require('../config/db');

const locationSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String },
  },
  { _id: false }
);

const emergencyContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String },
    role: {
      type: String,
      enum: ['passenger', 'driver', 'admin'],
      default: 'passenger',
    },
    profilePhoto: { type: String },
    homeLocation: locationSchema,
    pickupRadiusKm: { type: Number, default: 2, min: 0.5, max: 5 },
    emergencyContact: emergencyContactSchema,
    language: { type: String, enum: ['ne', 'en'], default: 'en' },
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    fcmToken: { type: String },
  },
  { timestamps: true }
);

userSchema.index({ 'homeLocation.lat': 1, 'homeLocation.lng': 1 });

userSchema.methods.toPublicJSON = function toPublicJSON() {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
