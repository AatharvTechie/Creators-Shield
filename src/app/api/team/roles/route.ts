import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Team from '@/models/Team';
import Creator from '@/models/Creator';
import { getSecurityContext, logTeamAction } from '@/lib/team-security';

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

    const team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) {
      const newTeam = new Team({
        creatorId: context.user._id,
        members: [],
        roles: [],
        logs: []
      });
      await newTeam.save();
      return NextResponse.json({ roles: [] });
    }

    return NextResponse.json({ roles: team.roles || [] });
  } catch (error) {
    console.error('Team roles API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);
    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Role management is OWNER ONLY
    if (!context.isOwner) {
      await logTeamAction(context.user._id, context, 'Unauthorized Access', 'Attempted to manage roles without owner status');
      return NextResponse.json({ error: 'Only team owners can manage roles.' }, { status: 403 });
    }

    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    const body = await req.json();
    const { role, permissions } = body;
    if (!role || !permissions) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    let team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) {
      team = new Team({
        creatorId: context.user._id,
        members: [],
        roles: [],
        logs: []
      });
    }

    team.roles.push({ role, permissions });

    await logTeamAction(
      context.user._id,
      context,
      'Create Role',
      `Added new team role: ${role} with permissions: ${permissions.join(', ')}`
    );

    await team.save();

    return NextResponse.json({ success: true, roles: team.roles });
  } catch (error) {
    console.error('Team roles POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);
    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Role management is OWNER ONLY
    if (!context.isOwner) {
      await logTeamAction(context.user._id, context, 'Unauthorized Access', 'Attempted to manage roles without owner status');
      return NextResponse.json({ error: 'Only team owners can manage roles.' }, { status: 403 });
    }

    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    const body = await req.json();
    const { role, permissions } = body;
    if (!role || !permissions) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    const team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });

    const roleObj = team.roles.find((r: any) => r.role === role);
    if (!roleObj) return NextResponse.json({ error: 'Role not found' }, { status: 404 });

    roleObj.permissions = permissions;

    await logTeamAction(
      context.user._id,
      context,
      'Update Role',
      `Updated permissions for role: ${role}. New permissions: ${permissions.join(', ')}`
    );

    await team.save();

    return NextResponse.json({ success: true, roles: team.roles });
  } catch (error) {
    console.error('Team roles PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const context = await getSecurityContext(req);
    if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Role management is OWNER ONLY
    if (!context.isOwner) {
      await logTeamAction(context.user._id, context, 'Unauthorized Access', 'Attempted to manage roles without owner status');
      return NextResponse.json({ error: 'Only team owners can manage roles.' }, { status: 403 });
    }

    if (!isPremium(context.user)) return NextResponse.json({ error: 'Premium required' }, { status: 403 });

    const body = await req.json();
    const { role } = body;
    if (!role) return NextResponse.json({ error: 'Missing role' }, { status: 400 });

    const team = await (Team as any).findOne({ creatorId: context.user._id });
    if (!team) return NextResponse.json({ error: 'Team not found' }, { status: 404 });

    team.roles = team.roles.filter((r: any) => r.role !== role);

    await logTeamAction(
      context.user._id,
      context,
      'Delete Role',
      `Removed role ${role} from the team configurations`
    );

    await team.save();

    return NextResponse.json({ success: true, roles: team.roles });
  } catch (error) {
    console.error('Team roles DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
