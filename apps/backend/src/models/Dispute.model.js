const { mongoose } = require('../config/db');

const disputeSchema = new mongoose.Schema(
  {
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['fare', 'safety', 'behaviour', 'route', 'other'],
      required: true,
    },
    description: { type: String, required: true, maxlength: 2000 },
    photoUrl: { type: String },
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved', 'dismissed'],
      default: 'open',
    },
    adminNotes: { type: String },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Dispute || mongoose.model('Dispute', disputeSchema);
