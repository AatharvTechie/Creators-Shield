import mongoose from 'mongoose';

const accountManagerSchema = new mongoose.Schema({
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  photoUrl: { type: String },
  assignedCreators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Creator' }],
}, { timestamps: true });

const AccountManager = mongoose.models.AccountManager || mongoose.model('AccountManager', accountManagerSchema);
export default AccountManager;