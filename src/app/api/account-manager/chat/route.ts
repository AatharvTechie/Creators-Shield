
import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import ChatMessageModel from '@/models/ChatMessage'; // Renamed to avoid conflict
import AccountManager from '@/models/AccountManager';
import { eraAIManager, UserContext } from '@/services/eraAIManager'; // Use eraAIManager
import dbConnect from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    let manager = await AccountManager.findOne({ assignedCreators: userId });
    
    if (!manager) {
      manager = new AccountManager({
        managerId: 'ai-assistant',
        name: 'AI Assistant',
        email: 'ai@creatorsshield.com',
        assignedCreators: [userId],
        isActive: true
      });
      await manager.save();
    }

    const messages = await ChatMessageModel.find({
      $or: [
        { sender: userId, receiver: manager.managerId },
        { sender: manager.managerId, receiver: userId },
      ],
    }).sort({ timestamp: 1 });

    return NextResponse.json({ messages: messages || [] });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;
  const userEmail = (req as any).user.email;
  const userName = (req as any).user.name || 'Creator';
  const { message } = await req.json();

  if (!message) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 });
  }

  try {
    let manager = await AccountManager.findOne({ assignedCreators: userId });
    
    if (!manager) {
      manager = new AccountManager({
        managerId: 'ai-assistant',
        name: 'AI Assistant',
        email: 'ai@creatorsshield.com',
        assignedCreators: [userId],
        isActive: true
      });
      await manager.save();
    }

    // Save User Message
    const userMessage = new ChatMessageModel({
      sender: userId,
      receiver: manager.managerId,
      manager: manager._id,
      message,
      messageType: 'creator',
      intent: 'General Inquiry',
      resolved: false,
      timestamp: new Date()
    });
    await userMessage.save();

    // Prepare Context for ERA AI
    const userContext: UserContext = {
      userId,
      name: userName,
      email: userEmail,
      preferences: {
        language: 'en',
        notification_frequency: 'real-time',
        automation_level: 'basic'
      },
      chat_history: [], // Could populate this if needed
      analytics_data: [],
      automation_settings: []
    };

    // Get Response from ERA AI (Gemini)
    const result = await eraAIManager.processQuery(message, userContext);

    // Save AI Response
    const aiMessage = new ChatMessageModel({
      sender: manager.managerId,
      receiver: userId,
      manager: manager._id,
      message: result.response,
      messageType: 'bot', // Maps to 'assistant' in frontend logic if needed, or keep 'bot'
      intent: result.type.category,
      resolved: true,
      timestamp: new Date(),
      actions: result.suggestions, // Save suggestions as actions
      suggestions: result.suggestions
    });
    await aiMessage.save();

    return NextResponse.json({ success: true, message: aiMessage });
  } catch (error) {
    console.error('Error processing chat message:', error);
    return NextResponse.json({ error: 'Failed to process chat message' }, { status: 500 });
  }
}
