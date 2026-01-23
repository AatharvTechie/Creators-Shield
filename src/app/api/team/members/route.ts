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

// GET /api/team/members/[id] - Get single member
export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);
    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    const url = new URL(req.url);
    const id = url.pathname.split('/').pop();
    let team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    const member = team.members.id(id);
    if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    return NextResponse.json({ member });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/team/members/[id] - Update member
export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);
    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    // Verify permission
    if (!context.isOwner && !checkPermission(context, 'edit')) {
      await logTeamAction(context.user._id, context, 'Unauthorized Access', 'Attempted to edit member without permissions');
      return NextResponse.json({ error: 'Permission denied. Warning: This action has been logged.' }, { status: 403 });
    }

    const url = new URL(req.url);
    const id = url.pathname.split('/').pop();
    const body = await req.json();
    let team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    const member = team.members.id(id);
    if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

    const oldRole = member.role;
    // Update fields
    if (body.name) member.name = body.name;
    if (body.email) member.email = body.email;
    if (body.role) member.role = body.role;
    if (body.permissions) member.permissions = body.permissions;
    member.lastActive = new Date();
    team.markModified('members');

    await logTeamAction(
      context.user._id,
      context,
      'Update Member',
      `Updated member ${member.name} (${member.email}). Role changed from ${oldRole} to ${member.role}`
    );

    await team.save();
    return NextResponse.json({ success: true, member });
  } catch (error) {
    console.error('Member PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/team/members/[id] - Remove member
export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);
    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    // Verify permission
    if (!context.isOwner && !checkPermission(context, 'delete')) {
      await logTeamAction(context.user._id, context, 'Unauthorized Access', 'Attempted to delete member without permissions');
      return NextResponse.json({ error: 'Permission denied. Warning: This action has been logged.' }, { status: 403 });
    }

    const url = new URL(req.url);
    const id = url.pathname.split('/').pop();
    let team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    const member = team.members.id(id);
    if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

    const memberInfo = `${member.name} (${member.email})`;
    member.remove();

    await logTeamAction(
      context.user._id,
      context,
      'Delete Member',
      `Removed member ${memberInfo} from the team`
    );

    await team.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Member DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
