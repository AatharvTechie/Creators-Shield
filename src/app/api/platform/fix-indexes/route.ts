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

        console.log('🔧 Dropping old index and creating new one...');

        // Drop the old index if it exists
        try {
            const collection = Platform.collection;
            await collection.dropIndex('userId_1_platform_1');
            console.log('✅ Old index dropped successfully');
        } catch (error: any) {
            if (error.code === 27) {
                console.log('ℹ️ Old index does not exist, skipping...');
            } else {
                console.log('⚠️ Error dropping old index:', error.message);
            }
        }

        // Ensure new index exists
        try {
            const collection = Platform.collection;
            await collection.createIndex(
                { userId: 1, platform: 1, 'data.channelId': 1 },
                { unique: true, sparse: true }
            );
            console.log('✅ New index created successfully');
        } catch (error: any) {
            console.log('ℹ️ New index already exists or error:', error.message);
        }

        return NextResponse.json({
            success: true,
            message: 'Database indexes updated successfully'
        });

    } catch (error) {
        console.error('Error updating indexes:', error);
        return NextResponse.json({
            error: 'Failed to update indexes'
        }, { status: 500 });
    }
}
