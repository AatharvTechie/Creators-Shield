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
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });
    let team = await Team.findOne({ creatorId: user._id });
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    const memberCount = team.members.length;
    const roles = team.roles;
    const recentActivity = team.logs.slice(-10).reverse();
    return NextResponse.json({ memberCount, roles, recentActivity });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}