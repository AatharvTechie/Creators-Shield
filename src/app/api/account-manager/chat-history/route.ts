import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import ChatMessage from '@/models/ChatMessage';
import dbConnect from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    // Group messages by date to create sessions
    const messages = await ChatMessage.find({
      $or: [{ sender: userId }, { receiver: userId }]
    }).sort({ timestamp: -1 });

    // Group messages into sessions (by day for now)
    const sessions = [];
    const sessionMap = new Map();

    messages.forEach(message => {
      const dateKey = new Date(message.timestamp).toDateString();
      if (!sessionMap.has(dateKey)) {
        sessionMap.set(dateKey, {
          _id: dateKey,
          startTime: message.timestamp,
          endTime: message.timestamp,
          messageCount: 0,
          lastMessage: '',
          resolved: true,
          tags: ['general']
        });
        sessions.push(sessionMap.get(dateKey));
      }
      
      const session = sessionMap.get(dateKey);
      session.messageCount++;
      session.lastMessage = message.message;
      if (new Date(message.timestamp) < new Date(session.startTime)) {
        session.startTime = message.timestamp;
      }
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    return NextResponse.json({ error: 'Failed to fetch chat history' }, { status: 500 });
  }
}