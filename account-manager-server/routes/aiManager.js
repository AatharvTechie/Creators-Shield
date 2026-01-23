import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { premiumOnly } from '../middleware/premium.js';
import AIManager from '../services/aiManager.js';
import ChatMessage from '../../src/models/ChatMessage.js';
import SupportTicket from '../../src/models/SupportTicket.js';
import CallRequest from '../../src/models/CallRequest.js';

const router = express.Router();

// AI Chat endpoint
router.post('/chat', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id || req.user._id;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get user's context (recent messages, tickets, etc.)
    const recentMessages = await ChatMessage.find({ $or: [{ sender: userId }, { receiver: userId }] })
      .sort({ timestamp: -1 })
      .limit(5);

    const context = {
      recentMessages,
      userId
    };

    // Get AI response
    const aiResponse = await AIManager.handleChat(message, context);

    // Save the conversation
    const userMessage = new ChatMessage({
      sender: userId,
      receiver: 'ai-manager',
      message,
      timestamp: new Date(),
      isAIMessage: false
    });

    const aiMessage = new ChatMessage({
      sender: 'ai-manager',
      receiver: userId,
      message: aiResponse,
      timestamp: new Date(),
      isAIMessage: true
    });

    await Promise.all([
      userMessage.save(),
      aiMessage.save()
    ]);

    res.json({
      success: true,
      message: aiResponse,
      messageId: aiMessage._id
    });

  } catch (err) {
    console.error('AI Chat Error:', err);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

// AI Ticket Response endpoint
router.post('/tickets/:ticketId/ai-response', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const userId = req.user.id || req.user._id;

    const ticket = await SupportTicket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticket.creator.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to access this ticket' });
    }

    // Get AI response for the ticket
    const aiResponse = await AIManager.handleTicket(ticket);

    // Add AI response to ticket messages
    ticket.messages.push({
      sender: 'ai-manager',
      message: aiResponse,
      timestamp: new Date(),
      isAIMessage: true
    });

    await ticket.save();

    res.json({
      success: true,
      response: aiResponse,
      ticket
    });

  } catch (err) {
    console.error('AI Ticket Response Error:', err);
    res.status(500).json({ error: 'Failed to process ticket response' });
  }
});

// AI Call Request Evaluation endpoint
router.post('/call-requests/:requestId/ai-evaluation', authMiddleware, premiumOnly, async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id || req.user._id;

    const callRequest = await CallRequest.findById(requestId);
    if (!callRequest) {
      return res.status(404).json({ error: 'Call request not found' });
    }

    if (callRequest.creator.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to access this call request' });
    }

    // Get AI evaluation of the call request
    const aiEvaluation = await AIManager.evaluateCallRequest(callRequest);

    // Update call request with AI response
    callRequest.aiEvaluation = aiEvaluation;
    callRequest.evaluatedAt = new Date();
    await callRequest.save();

    res.json({
      success: true,
      evaluation: aiEvaluation,
      callRequest
    });

  } catch (err) {
    console.error('AI Call Evaluation Error:', err);
    res.status(500).json({ error: 'Failed to evaluate call request' });
  }
});

export default router;