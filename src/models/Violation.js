import mongoose from 'mongoose';

const violationSchema = new mongoose.Schema({
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
  originalContentTitle: { type: String, required: true },
  originalContentUrl: { type: String, required: true },
  infringingContentSnippet: { type: String },
  matchedURL: { type: String, required: true },
  platform: { type: String, enum: ['youtube', 'web', 'instagram', 'tiktok'], required: true },
  matchScore: { type: Number, required: true },
  detectedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending_review', 'action_taken', 'dismissed', 'takedown_requested', 'takedown_approved', 'takedown_rejected'], default: 'pending_review' },
  assignedTo: { type: String }, // Member ID or Creator ID
  assignedAt: { type: Date },
  takedownRequestedBy: { type: String },
  takedownApprovedBy: { type: String },
  takedownNote: { type: String },
  timeline: [
    {
      status: { type: String },
      date: { type: Date, default: Date.now },
      by: { type: String }, // Name or ID
      note: { type: String }
    }
  ],
});

const Violation = (mongoose.models && mongoose.models.Violation) || mongoose.model('Violation', violationSchema);

export default Violation; 