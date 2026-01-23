import { NextRequest } from 'next/server';
import Team from '@/models/Team';
import Creator from '@/models/Creator';
import jwt from 'jsonwebtoken';

export interface SecurityContext {
    user: any;
    isOwner: boolean;
    memberId?: string;
    role?: string;
    permissions: string[];
    auditData: {
        ip: string;
        userAgent: string;
        location: string;
    };
}

/**
 * Validates a request, identifies the user/team member, and prepares audit data.
 */
export async function getSecurityContext(req: NextRequest): Promise<SecurityContext | null> {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return null;

    const token = authHeader.replace('Bearer ', '');
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        const userId = decoded.id || decoded._id || decoded.userId;
        if (!userId) return null;

        // Default audit data
        const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
        const userAgent = req.headers.get('user-agent') || 'unknown';
        const location = req.headers.get('x-vercel-ip-city') || 'unknown';

        const auditData = { ip, userAgent, location };

        // Check if user is a primary Creator (Owner)
        const creator = await (Creator as any).findById(userId);
        if (creator) {
            return {
                user: creator,
                isOwner: true,
                permissions: ['all'], // Owners have all permissions
                auditData
            };
        }

        // If not a creator, check if they are a team member
        // We search across all teams for this email
        const email = decoded.email;
        if (!email) return null;

        const team = await (Team as any).findOne({ 'members.email': email });
        if (!team) return null;

        const member = team.members.find((m: any) => m.email === email);
        if (!member || member.status !== 'active') return null;

        // Get the actual owner of the team
        const owner = await (Creator as any).findById(team.creatorId);

        return {
            user: owner, // We act on behalf of the owner but with limited perms
            isOwner: false,
            memberId: member._id.toString(),
            role: member.role,
            permissions: member.permissions || [],
            auditData
        };
    } catch (err) {
        console.error('Security context error:', err);
        return null;
    }
}

/**
 * Records an action in the team audit log.
 */
export async function logTeamAction(
    creatorId: string,
    context: SecurityContext,
    action: string,
    details: string
) {
    try {
        const team = await (Team as any).findOne({ creatorId });
        if (!team) return;

        team.logs.push({
            memberId: context.isOwner ? creatorId : context.memberId,
            memberName: context.isOwner ? 'Owner' : context.user.name || context.user.email,
            action,
            details,
            timestamp: new Date(),
            ip: context.auditData.ip,
            userAgent: context.auditData.userAgent,
            location: context.auditData.location
        });

        await team.save();
    } catch (err) {
        console.error('Audit logging error:', err);
    }
}

/**
 * Middleware-like check for permissions.
 */
export function checkPermission(context: SecurityContext, requiredPermission: string): boolean {
    if (context.isOwner) return true;
    return context.permissions.includes(requiredPermission);
}
