import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Team from '@/models/Team';
import Creator from '@/models/Creator';
import jwt from 'jsonwebtoken';

async function dbConnect() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI!, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  }
}

async function getUser(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const userId = decoded.id || decoded._id || decoded.userId;
    if (!userId) return null;
    const user = await Creator.findById(userId);
    return user;
  } catch (err) {
    console.error('JWT verification error:', err);
    return null;
  }
}

function isPremium(user: any) {
  return user && (user.plan === 'monthly' || user.plan === 'yearly');
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const user = await getUser(req);
    
    console.log('Team logs API - User:', user ? { id: user._id, email: user.email, plan: user.plan } : 'No user');
    
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(user)) {
      console.log('Team logs API - User not premium:', user.plan);
      return NextResponse.json({ error: 'Premium required' }, { status: 403 });
    }

    const team = await Team.findOne({ creatorId: user._id });
    if (!team) {
      // Create a default team if it doesn't exist
      const newTeam = new Team({
        creatorId: user._id,
        members: [],
        roles: [],
        logs: []
      });
      await newTeam.save();
      return NextResponse.json({ logs: [] });
    }

    return NextResponse.json({ logs: team.logs || [] });
  } catch (error) {
    console.error('Team logs API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}