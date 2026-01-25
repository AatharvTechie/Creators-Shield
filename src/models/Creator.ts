import mongoose, { Schema, model, models, Model, Document } from 'mongoose';

export interface ICreator extends Document {
    name: string;
    email: string;
    password: string;
    youtubeChannel?: {
        id?: string;
        title?: string;
        thumbnail?: string;
    };
    youtubeChannelId?: string;
    avatar?: string;
    status: 'active' | 'suspended' | 'deactivated';
    suspensionTimestamp?: Date;
    deactivationTimestamp?: Date;
    approvalTimestamp?: Date;
    reactivationRequest?: {
        requestedAt?: Date;
        reason?: string;
        explanation?: string;
        status: 'pending' | 'approved' | 'rejected';
    };
    channelGuard: {
        antiSpam: boolean;
        copyrightAlerts: boolean;
        realTimeProtection: boolean;
        whitelist: string[];
        syncInterval: string;
    };
    notificationPreferences: {
        copyrightMatches: boolean;
        weeklyReports: boolean;
        promotionalEmails: boolean;
        securityAlerts: boolean;
    };
    createdAt: Date;
    twoFactorSecret?: string;
    twoFactorEnabled: boolean;
    disconnectApproved: boolean;
    plan?: 'free' | 'monthly' | 'yearly' | 'expired';
    trialStart: Date;
    planExpiry?: Date;
    subscriptionId?: string;
    passwordResetCode?: string;
    passwordResetExpires?: Date;
}

const creatorSchema = new Schema<ICreator>({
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

const Creator: Model<ICreator> = models.Creator || model<ICreator>('Creator', creatorSchema);

export default Creator;
