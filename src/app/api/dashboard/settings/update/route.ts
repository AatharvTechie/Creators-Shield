import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth-utils';
import dbConnect from '@/lib/mongodb';

export async function POST(req: NextRequest) {
    try {
        await dbConnect();
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'No token' }, { status: 401 });
        }
        const token = authHeader.substring(7);
        const payload = await verifyToken(token);
        if (!payload?.email) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const { key, value } = await req.json();

        // Map keys to DB fields
        // This is a simple implementation. In a real app, strict validation is needed
        let update: any = {};
        if (key === 'autoWatermark') {
            update = { 'channelGuard.watermarkEnabled': value };
        } else if (key === 'scanCycle') {
            update = { 'channelGuard.syncInterval': value };
        }

        const Creator = (await import('@/models/Creator')).default;
        await (Creator as any).findOneAndUpdate(
            { email: payload.email },
            { $set: update }
        );

        return NextResponse.json({ success: true, message: 'Settings updated' });

    } catch (error) {
        console.error('Settings Update Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
