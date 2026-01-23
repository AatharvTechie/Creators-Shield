
import mongoose from 'mongoose';

const deviceSessionSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, index: true },
  deviceInfo: {
    fingerprint: { type: String, required: true },
    userAgent: { type: String },
    ipAddress: { type: String },
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, index: { expires: '1d' } }, // Auto-delete after inactivity
});

// Compound index to ensure one active session per device per user
deviceSessionSchema.index({ userEmail: 1, 'deviceInfo.fingerprint': 1, isActive: 1 }, { unique: true });

const DeviceSession = mongoose.models.DeviceSession || mongoose.model('DeviceSession', deviceSessionSchema);

export default DeviceSession;
