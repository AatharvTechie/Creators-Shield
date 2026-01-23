import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'AccountManager' },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false },
  messageType: { type: String, enum: ['creator', 'bot'], required: true },
  intent: { type: String },
  resolved: { type: Boolean, default: false },
  language: { type: String, default: 'en' }
}, { timestamps: true });

const ChatMessage = mongoose.models.ChatMessage || mongoose.model('ChatMessage', chatMessageSchema);
export default ChatMessage;