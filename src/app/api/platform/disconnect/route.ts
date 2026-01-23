import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Platform from '@/models/Platform';
import { verifyToken } from '@/lib/auth-utils';

export async function POST(req: NextRequest) {
    try {
        await dbConnect();

        // Get user from JWT token
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'No token provided' }, { status: 401 });
        }

        const token = authHeader.substring(7);
        const payload = await verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const { channelId } = await req.json();

        if (!channelId) {
            return NextResponse.json({
                error: 'Channel ID is required'
            }, { status: 400 });
        }

        // Find and delete the channel
        const result = await Platform.findOneAndDelete({
            userId: payload.email,
            platform: 'youtube',
            'data.channelId': channelId
        });

        if (!result) {
            return NextResponse.json({
                error: 'Channel not found'
            }, { status: 404 });
        }

        // If we deleted the active channel, activate another one if available
        if (result.status === 'connected') {
            const remainingChannel = await Platform.findOne({
                userId: payload.email,
                platform: 'youtube'
            });

            if (remainingChannel) {
                await Platform.findByIdAndUpdate(remainingChannel._id, {
                    status: 'connected'
                });
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Channel disconnected successfully'
        });

    } catch (error) {
        console.error('Error disconnecting channel:', error);
        return NextResponse.json({
            error: 'Failed to disconnect channel'
        }, { status: 500 });
    }
}
