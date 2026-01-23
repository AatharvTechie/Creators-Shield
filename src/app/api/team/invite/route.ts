import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Team from '@/models/Team';
import Creator from '@/models/Creator';
import jwt from 'jsonwebtoken';
import { sendInviteEmail } from '@/utils/brevo-email'; // Assuming this is the Brevo utility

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

// POST /api/team/invite - Invite a member
export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const user = await getUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });
    const body = await req.json();
    const { name, email, role, permissions } = body;
    if (!name || !email || !role || !permissions) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    let team = await Team.findOne({ creatorId: user._id });
    if (!team) {
      team = new Team({ creatorId: user._id, members: [], roles: [], logs: [] });
    }
    // Check if member already exists
    const existingMember = team.members.find((member: any) => member.email === email);
    if (existingMember) {
      return NextResponse.json({ error: 'Member already exists' }, { status: 400 });
    }
    // Generate invite token
    const inviteToken = jwt.sign({ email, teamId: team._id, role, permissions }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    // Send invite email via Brevo
    await sendInviteEmail({ to: email, name, inviteToken, inviter: user.name || user.email });
    // Add member as pending
    team.members.push({ name, email, role, permissions, status: 'pending', invitedAt: new Date() });
    team.logs.push({ memberId: null, action: `Invited ${name} (${email}) as ${role}`, timestamp: new Date(), details: `Invite sent. Permissions: ${permissions.join(', ')}` });
    await team.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/team/invite/accept - Accept invite
export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { inviteToken } = body;
    if (!inviteToken) return NextResponse.json({ error: 'Missing invite token' }, { status: 400 });
    let payload: any;
    try {
      payload = jwt.verify(inviteToken, process.env.JWT_SECRET!);
    } catch (err) {
      return NextResponse.json({ error: 'Invalid or expired invite token' }, { status: 400 });
    }
    const { email, teamId, role, permissions } = payload;
    let team = await Team.findById(teamId);
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    const member = team.members.find((m: any) => m.email === email && m.status === 'pending');
    if (!member) return NextResponse.json({ error: 'Invite not found or already accepted' }, { status: 404 });
    member.status = 'active';
    member.role = role;
    member.permissions = permissions;
    member.lastActive = new Date();
    await team.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}