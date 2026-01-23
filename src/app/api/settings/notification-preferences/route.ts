import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Creator from '@/models/Creator.js';

export async function POST(req: NextRequest) {
    try {
        const { email, preferences } = await req.json();

        if (!email || !preferences) {
            return NextResponse.json({ error: 'Missing email or preferences' }, { status: 400 });
        }

        await connectToDatabase();

        const result = await (Creator as any).updateOne(
            { email },
            { $set: { notificationPreferences: preferences } }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, preferences });
    } catch (error) {
        console.error('Error updating notification preferences:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
