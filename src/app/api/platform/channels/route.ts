import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Platform from '@/models/Platform';
import { verifyToken } from '@/lib/auth-utils';

export async function GET(req: NextRequest) {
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

        // Fetch all YouTube channels for this user
        const channels = await Platform.find({
            userId: payload.email,
            platform: 'youtube'
        }).sort({ connectedAt: -1 });

        return NextResponse.json({
            success: true,
            channels
        });

    } catch (error) {
        console.error('Error fetching channels:', error);
        return NextResponse.json({
            error: 'Failed to fetch channels'
        }, { status: 500 });
    }
}
