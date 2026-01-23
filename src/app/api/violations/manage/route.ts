import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Violation from '@/models/Violation';
import { getSecurityContext, logTeamAction, checkPermission } from '@/lib/team-security';

/**
 * Handles Violation Management: Assignments, Takedown Requests, and Approvals.
 * POST /api/violations/manage
 */
export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();
        const context = await getSecurityContext(req);
        if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await req.json();
        const { violationId, action, targetMemberId, note } = body;

        if (!violationId || !action) {
            return NextResponse.json({ error: 'Missing violationId or action' }, { status: 400 });
        }

        const violation = await Violation.findById(violationId);
        if (!violation) return NextResponse.json({ error: 'Violation not found' }, { status: 404 });

        // Verify the violation belongs to the creator of this security context
        if (violation.creatorId.toString() !== context.user._id.toString()) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        switch (action) {
            case 'assign':
                if (!context.isOwner && !checkPermission(context, 'edit')) {
                    return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
                }
                violation.assignedTo = targetMemberId || context.user.email;
                violation.assignedAt = new Date();
                violation.timeline.push({
                    status: 'assigned',
                    date: new Date(),
                    by: context.isOwner ? 'Owner' : context.user.email,
                    note: note || `Assigned to ${targetMemberId}`
                });
                await logTeamAction(context.user._id, context, 'Assign Violation', `Assigned violation ${violationId} to ${targetMemberId}`);
                break;

            case 'request_takedown':
                if (!checkPermission(context, 'monitor') && !checkPermission(context, 'legal')) {
                    return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
                }
                violation.status = 'takedown_requested';
                violation.takedownRequestedBy = context.isOwner ? 'Owner' : context.memberId;
                violation.takedownNote = note;
                violation.timeline.push({
                    status: 'takedown_requested',
                    date: new Date(),
                    by: context.isOwner ? 'Owner' : context.user.email,
                    note: note || 'Requested DMCA takedown'
                });
                await logTeamAction(context.user._id, context, 'Request Takedown', `Requested takedown for violation ${violationId}`);
                break;

            case 'approve_takedown':
                if (!context.isOwner) {
                    return NextResponse.json({ error: 'Only team owners can approve takedowns.' }, { status: 403 });
                }
                violation.status = 'takedown_approved';
                violation.takedownApprovedBy = context.user._id;
                violation.timeline.push({
                    status: 'takedown_approved',
                    date: new Date(),
                    by: 'Owner (Approved)',
                    note: note || 'Takedown request approved by Creator'
                });
                await logTeamAction(context.user._id, context, 'Approve Takedown', `Approved takedown for violation ${violationId}`);
                break;

            case 'reject_takedown':
                if (!context.isOwner) {
                    return NextResponse.json({ error: 'Only team owners can reject takedowns.' }, { status: 403 });
                }
                violation.status = 'takedown_rejected';
                violation.timeline.push({
                    status: 'takedown_rejected',
                    date: new Date(),
                    by: 'Owner (Rejected)',
                    note: note || 'Takedown request rejected'
                });
                await logTeamAction(context.user._id, context, 'Reject Takedown', `Rejected takedown for violation ${violationId}`);
                break;

            case 'dismiss':
                if (!context.isOwner && !checkPermission(context, 'delete')) {
                    return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
                }
                violation.status = 'dismissed';
                violation.timeline.push({
                    status: 'dismissed',
                    date: new Date(),
                    by: context.isOwner ? 'Owner' : context.user.email,
                    note: note || 'Violation dismissed as false positive'
                });
                await logTeamAction(context.user._id, context, 'Dismiss Violation', `Dismissed violation ${violationId}`);
                break;

            default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        await violation.save();
        return NextResponse.json({ success: true, violation });

    } catch (error) {
        console.error('Violation management error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
