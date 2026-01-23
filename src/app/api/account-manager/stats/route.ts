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
    // Get total chat messages
    const totalChats = await ChatMessage.countDocuments({
      $or: [{ sender: userId }, { receiver: userId }]
    });

    // Mock data for other stats (you can implement these later)
    const stats = {
      totalChats,
      savedResponses: 0, // Will be implemented with saved responses API
      openTickets: 0,    // Will be implemented with tickets API
      resolvedTickets: 0 // Will be implemented with tickets API
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}