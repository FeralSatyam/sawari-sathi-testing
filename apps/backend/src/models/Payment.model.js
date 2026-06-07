const { mongoose } = require('../config/db');

const paymentSchema = new mongoose.Schema(
  {
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    amount: { type: Number, required: true },
    commissionAmt: { type: Number, default: 0 },
    driverPayout: { type: Number, default: 0 },
    gateway: { type: String, enum: ['esewa', 'khalti', 'cash'], required: true },
    gatewayRef: { type: String },
    gatewayStatus: { type: String },
    status: {
      type: String,
      enum: ['initiated', 'held', 'released', 'refunded', 'failed'],
      default: 'initiated',
    },
    heldAt: { type: Date },
    releasedAt: { type: Date },
    refundedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
