import express from 'express';
import mongoose from 'mongoose';
import { authMiddleware } from '../middleware/auth.js';
import { premiumOnly } from '../middleware/premium.js';
import path from 'path';

// Import models (adjust path as needed)
import AccountManager from '../../src/models/AccountManager.js';
import ChatMessage from '../../src/models/ChatMessage.js';
import Creator from '../../src/models/Creator.js';
import SupportTicket from '../../src/models/SupportTicket.js';
import CallRequest from '../../src/models/CallRequest.js';

const router = express.Router();

// Get assigned manager info for logged-in user
router.get('/info', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    // Try to find a manager assigned to this user
    let manager = await AccountManager.findOne({ assignedCreators: userId });
    if (!manager) {
      // If not found, auto-create an "AI Manager" and assign this user
      // Find or create a dedicated AI bot creator profile
      let aiBotCreator = await Creator.findOne({ email: "ai.manager@creatorshield.com" });
      if (!aiBotCreator) {
        aiBotCreator = await Creator.create({
          name: "AI Manager Bot",
          email: "ai.manager@creatorshield.com",
          password: "__ai__bot__", // Not used for login
          avatar: "/ai-bot-avatar.png",
          plan: "yearly"
        });
      }
      manager = await AccountManager.findOneAndUpdate(
        { name: "AI Manager" },
        {
          $setOnInsert: {
            managerId: aiBotCreator._id,
            name: "AI Manager",
            email: aiBotCreator.email,
            photoUrl: aiBotCreator.avatar || "/ai-bot-avatar.png"
          },
          $addToSet: { assignedCreators: userId }
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
    }
    res.json({ manager });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Admin assigns manager to a user
router.post('/assign', authMiddleware, async (req, res) => {
  try {
    // Only allow admin (role check)
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    const { managerId, creatorId } = req.body;
    if (!managerId || !creatorId) return res.status(400).json({ error: 'Missing managerId or creatorId' });
    const manager = await AccountManager.findOne({ managerId });
    if (!manager) return res.status(404).json({ error: 'Manager not found' });
    if (!manager.assignedCreators.includes(creatorId)) manager.assignedCreators.push(creatorId);
    await manager.save();
    res.json({ success: true, manager });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Get chat history between manager and creator
router.get('/chat', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    // Find manager for this user
    const manager = await AccountManager.findOne({ assignedCreators: userId });
    if (!manager) return res.status(404).json({ error: 'No manager assigned' });
    // Get all chat messages between this user and manager
    const messages = await ChatMessage.find({
      $or: [
        { sender: userId, receiver: manager.managerId },
        { sender: manager.managerId, receiver: userId }
      ]
    }).sort({ timestamp: 1 });
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Send a chat message
router.post('/chat', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });
    // Find manager for this user
    const manager = await AccountManager.findOne({ assignedCreators: userId });
    if (!manager) return res.status(404).json({ error: 'No manager assigned' });
    // Save message (from user to manager)
    const chatMsg = new ChatMessage({
      sender: userId,
      receiver: manager.managerId,
      manager: manager._id,
      message,
      timestamp: new Date(),
      read: false
    });
    await chatMsg.save();
    res.json({ success: true, chatMsg });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// List support tickets for user (or manager)
router.get('/tickets', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const role = req.user.role;
    let tickets;
    if (role === 'admin' || role === 'manager') {
      // Manager: show tickets assigned to them
      tickets = await SupportTicket.find({ manager: userId });
    } else {
      // Creator: show their own tickets
      tickets = await SupportTicket.find({ creator: userId });
    }
    res.json({ tickets });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Create a new support ticket
router.post('/tickets', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { subject, description } = req.body;
    if (!subject || !description) return res.status(400).json({ error: 'Subject and description required' });
    const ticket = new SupportTicket({
      creator: userId,
      subject,
      description,
      status: 'open',
      messages: [{ sender: userId, message: description, timestamp: new Date() }]
    });
    await ticket.save();
    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// List call requests for user (or manager)
router.get('/call-request', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const role = req.user.role;
    let calls;
    if (role === 'admin' || role === 'manager') {
      calls = await CallRequest.find({ manager: userId });
    } else {
      calls = await CallRequest.find({ creator: userId });
    }
    res.json({ calls });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Create a call request
router.post('/call-request', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { notes } = req.body;
    // Find manager for this user
    const manager = await AccountManager.findOne({ assignedCreators: userId });
    if (!manager) return res.status(404).json({ error: 'No manager assigned' });
    const call = new CallRequest({
      creator: userId,
      manager: manager._id,
      notes,
      status: 'pending',
      requestedAt: new Date()
    });
    await call.save();
    res.json({ success: true, call });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

export default router;