import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';

// TicketMessage Schema
const TicketMessageSchema = new mongoose.Schema({
  sender: { type: String, required: true },
  senderType: { type: String, enum: ['creator', 'support', 'bot'], required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  attachments: [{ type: String }]
});

// SupportTicket Schema
const SupportTicketSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['open', 'in-progress', 'resolved', 'closed'], 
    default: 'open' 
  },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'urgent'], 
    default: 'medium' 
  },
  category: { type: String, default: 'general' },
  messages: [TicketMessageSchema],
  assignedTo: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const SupportTicket = mongoose.models.SupportTicket || mongoose.model('SupportTicket', SupportTicketSchema);

export async function GET(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    const tickets = await SupportTicket.find({ userId }).sort({ updatedAt: -1 });
    return NextResponse.json({ tickets });
  } catch (error) {
    console.error('Error fetching support tickets:', error);
    return NextResponse.json({ error: 'Failed to fetch support tickets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;
  const { title, description, category, priority } = await req.json();

  if (!title || !description) {
    return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
  }

  try {
    const ticket = new SupportTicket({
      userId,
      title,
      description,
      category: category || 'general',
      priority: priority || 'medium',
      messages: [{
        sender: userId,
        senderType: 'creator',
        message: description,
        timestamp: new Date()
      }]
    });

    await ticket.save();
    return NextResponse.json({ ticket });
  } catch (error) {
    console.error('Error creating support ticket:', error);
    return NextResponse.json({ error: 'Failed to create support ticket' }, { status: 500 });
  }
}