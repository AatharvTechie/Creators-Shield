import mongoose from 'mongoose';

const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, required: true },
  permissions: [{ type: String, required: true }],
  status: { type: String, enum: ['pending', 'active'], default: 'pending' },
  invitedAt: { type: Date, default: Date.now },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator' }, // ID of the person who invited
  lastActive: { type: Date },
}, { _id: true });

const teamRoleSchema = new mongoose.Schema({
  role: { type: String, required: true },
  permissions: [{ type: String, required: true }],
}, { _id: false });

const teamLogSchema = new mongoose.Schema({
  memberId: { type: String }, // Can be creator ID or member ID string
  memberName: { type: String },
  action: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  details: { type: String },
  ip: { type: String },
  userAgent: { type: String },
  location: { type: String },
}, { _id: true });

const teamSchema = new mongoose.Schema({
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true, index: true },
  members: [teamMemberSchema],
  roles: [teamRoleSchema],
  logs: [teamLogSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { collection: 'teams' });

const Team = (mongoose.models && mongoose.models.Team)
  ? mongoose.models.Team
  : mongoose.model('Team', teamSchema);

export default Team;