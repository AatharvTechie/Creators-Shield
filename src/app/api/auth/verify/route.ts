import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth-utils';
import connectToDatabase from '@/lib/mongodb';
import Creator from '@/models/Creator';

export async function GET(req: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const token = authHeader.substring(7);

    // Verify the token
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Connect to database to get full user data
    await connectToDatabase();

    // Find user in database
    const user = await (Creator as any).findOne({ email: payload.email }).lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check for plan expiry
    let effectivePlan = user.plan || 'free';
    if (user.planExpiry) {
      const expiryDate = new Date(user.planExpiry);
      if (expiryDate < new Date()) {
        effectivePlan = 'free';
      }
    }

    // Return user data (excluding sensitive information)
    return NextResponse.json({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: payload.role,
      plan: effectivePlan,
      planExpiry: user.planExpiry,
      youtubeChannelId: user.youtubeChannelId,
      youtubeChannel: user.youtubeChannel,
      disconnectApproved: user.disconnectApproved,
      status: user.status
    });

  } catch (error) {
    console.error('Token verification failed:', error);
    return NextResponse.json({
      error: 'Token verification failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 