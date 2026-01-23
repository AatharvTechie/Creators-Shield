
import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import CallRequest from '@/models/CallRequest';
import AccountManager from '@/models/AccountManager';
import dbConnect from '@/lib/mongodb';

export async function POST(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;
  const { reason } = await req.json();

  if (!reason) {
    return NextResponse.json({ error: 'Reason is required' }, { status: 400 });
  }

  try {
    const manager = await AccountManager.findOne({ assignedCreators: userId });
    if (!manager) {
      return NextResponse.json({ error: 'No manager assigned' }, { status: 404 });
    }

    const call = new CallRequest({
      creator: userId,
      manager: manager._id,
      notes: reason,
      status: 'pending',
      requestedAt: new Date(),
    });
    await call.save();
    return NextResponse.json({ success: true, call });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create call request' }, { status: 500 });
  }
}
