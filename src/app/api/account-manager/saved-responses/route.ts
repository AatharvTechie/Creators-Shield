import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';

// SavedResponse Schema
const SavedResponseSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  tags: [{ type: String }],
  category: { type: String, default: 'general' },
  useCount: { type: Number, default: 0 },
  lastUsed: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const SavedResponse = mongoose.models.SavedResponse || mongoose.model('SavedResponse', SavedResponseSchema);

export async function GET(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    const responses = await SavedResponse.find({ userId }).sort({ updatedAt: -1 });
    return NextResponse.json({ responses });
  } catch (error) {
    console.error('Error fetching saved responses:', error);
    return NextResponse.json({ error: 'Failed to fetch saved responses' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;
  const { title, content, tags, category } = await req.json();

  if (!title || !content) {
    return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
  }

  try {
    const response = new SavedResponse({
      userId,
      title,
      content,
      tags: tags || [],
      category: category || 'general'
    });

    await response.save();
    return NextResponse.json({ response });
  } catch (error) {
    console.error('Error creating saved response:', error);
    return NextResponse.json({ error: 'Failed to create saved response' }, { status: 500 });
  }
}