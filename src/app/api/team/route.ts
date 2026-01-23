import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Team from '@/models/Team';
import Creator from '@/models/Creator';
import { getSecurityContext, logTeamAction, checkPermission } from '@/lib/team-security';

async function dbConnect() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI!);
  }
}

function isPremium(user: any) {
  return user && (user.plan === 'monthly' || user.plan === 'yearly');
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);

    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(context.user)) {
      return NextResponse.json({ error: 'Premium required' }, { status: 403 });
    }

    let team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) {
      team = new Team({
        creatorId: context.user._id,
        members: [],
        roles: [],
        logs: []
      });
      await team.save();
    }

    return NextResponse.json({ team });
  } catch (error) {
    console.error('Team API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);

    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    // Check permission to manage team
    if (!context.isOwner && !checkPermission(context, 'upload')) {
      await logTeamAction(context.user._id, context, 'Unauthorized Access', 'Attempted to invite a member without permissions');
      return NextResponse.json({ error: 'Permission denied. Warning: This action has been logged.' }, { status: 403 });
    }

    const body = await req.json();
    const { name, email, role, permissions } = body;

    if (!name || !email || !role || !permissions) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) {
      team = new Team({
        creatorId: context.user._id,
        members: [],
        roles: [],
        logs: []
      });
    }

    // Check if member already exists
    const existingMember = team.members.find((member: any) => member.email === email);
    if (existingMember) {
      return NextResponse.json({ error: 'Member already exists' }, { status: 400 });
    }

    // Add new member
    team.members.push({
      name,
      email,
      role,
      permissions,
      status: 'pending',
      invitedAt: new Date(),
      invitedBy: context.isOwner ? context.user._id : context.memberId
    });

    // Log the action with security context
    await logTeamAction(
      context.user._id,
      context,
      'Invite Member',
      `Invited ${name} (${email}) as ${role} with permissions: ${permissions.join(', ')}`
    );

    await team.save();

    return NextResponse.json({ success: true, team });
  } catch (error) {
    console.error('Team POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
