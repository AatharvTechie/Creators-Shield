
import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import SupportTicket from '@/models/SupportTicket';
import dbConnect from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    const tickets = await SupportTicket.find({ creator: userId });
    return NextResponse.json({ tickets });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;
  const { subject, description } = await req.json();

  if (!subject || !description) {
    return NextResponse.json({ error: 'Subject and description are required' }, { status: 400 });
  }

  try {
    const ticket = new SupportTicket({
      creator: userId,
      subject,
      description,
      status: 'open',
      messages: [{ sender: userId, message: description, timestamp: new Date() }],
    });
    await ticket.save();
    return NextResponse.json({ success: true, ticket });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
