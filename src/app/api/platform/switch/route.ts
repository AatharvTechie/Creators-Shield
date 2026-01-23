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

        // Find the channel to switch to
        const targetChannel = await Platform.findOne({
            userId: payload.email,
            platform: 'youtube',
            'data.channelId': channelId
        });

        if (!targetChannel) {
            return NextResponse.json({
                error: 'Channel not found'
            }, { status: 404 });
        }

        // Disable all other YouTube channels
        await Platform.updateMany(
            { userId: payload.email, platform: 'youtube' },
            { status: 'disabled' }
        );

        // Enable the target channel
        await Platform.findByIdAndUpdate(targetChannel._id, {
            status: 'connected',
            connectedAt: new Date()
        });

        return NextResponse.json({
            success: true,
            message: 'Channel switched successfully'
        });

    } catch (error) {
        console.error('Error switching channel:', error);
        return NextResponse.json({
            error: 'Failed to switch channel'
        }, { status: 500 });
    }
}
