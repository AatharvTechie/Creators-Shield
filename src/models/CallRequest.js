import mongoose from 'mongoose';

const callRequestSchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'AccountManager' },
  requestedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'scheduled', 'completed', 'cancelled'], default: 'pending' },
  scheduledFor: { type: Date },
  notes: { type: String },
}, { timestamps: true });

const CallRequest = mongoose.models.CallRequest || mongoose.model('CallRequest', callRequestSchema);
export default CallRequest;