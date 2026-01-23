import mongoose from 'mongoose';

const creatorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true }, // hashed password
  youtubeChannel: {
    id: String,
    title: String,
    thumbnail: String,
  }, // optional
  youtubeChannelId: { type: String }, // Separate field for easy querying
  avatar: { type: String }, // Add avatar field for profile picture
  status: { type: String, enum: ['active', 'suspended', 'deactivated'], default: 'active' },
  suspensionTimestamp: { type: Date }, // Track when user was suspended
  deactivationTimestamp: { type: Date }, // Track when user was deactivated
  approvalTimestamp: { type: Date }, // Track when reactivation was approved (for 24-hour countdown)
  reactivationRequest: {
    requestedAt: { type: Date },
    reason: { type: String },
    explanation: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
  },
  channelGuard: {
    antiSpam: { type: Boolean, default: false },
    copyrightAlerts: { type: Boolean, default: true },
    realTimeProtection: { type: Boolean, default: false },
    whitelist: [{ type: String }],
    syncInterval: { type: String, default: 'daily' }
  },
  notificationPreferences: {
    copyrightMatches: { type: Boolean, default: true },
    weeklyReports: { type: Boolean, default: true },
    promotionalEmails: { type: Boolean, default: false },
    securityAlerts: { type: Boolean, default: true }
  },
  createdAt: { type: Date, default: Date.now },
  twoFactorSecret: { type: String },
  twoFactorEnabled: { type: Boolean, default: false },
  disconnectApproved: { type: Boolean, default: false },
  // Subscription/payment fields
  plan: { type: String, enum: ['free', 'monthly', 'yearly', 'expired'] },
  trialStart: { type: Date, default: Date.now },
  planExpiry: { type: Date },
  subscriptionId: { type: String }, // Razorpay subscription ID
  // Password reset fields
  passwordResetCode: { type: String },
  passwordResetExpires: { type: Date },
}, { collection: 'creators' });

const Creator = (mongoose.models && mongoose.models.Creator)
  ? mongoose.models.Creator
  : mongoose.model('Creator', creatorSchema);

export default Creator; 