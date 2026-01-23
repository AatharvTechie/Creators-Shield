import mongoose from 'mongoose';

const videoSnapshotSchema = new mongoose.Schema({
  videoId: { type: String, required: true, unique: true },
  channelId: { type: String, required: true },
  creatorEmail: { type: String, required: true },
  title: { type: String },
  uploadDate: { type: Date, required: true },
  duration: { type: String },
  isShort: { type: Boolean, default: false },
  lastSyncedAt: { type: Date, default: Date.now }
}, { collection: 'video_snapshots' });

// Ensure unique index on videoId
videoSnapshotSchema.index({ videoId: 1 }, { unique: true });
// TTL index as a failsafe (expire after 1 hour if not manually deleted)
videoSnapshotSchema.index({ lastSyncedAt: 1 }, { expireAfterSeconds: 3600 });

const VideoSnapshot = (mongoose.models && mongoose.models.VideoSnapshot)
  ? mongoose.models.VideoSnapshot
  : mongoose.model('VideoSnapshot', videoSnapshotSchema);

export default VideoSnapshot;