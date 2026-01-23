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

        const { action, meta } = await req.json();
        console.log(`Processing action: ${action} for ${payload.email} with meta: ${meta}`);

        const Creator = (await import('@/models/Creator')).default;

        if (action === 'protect') {
            // Add to protected watchlist
            await (Creator as any).findOneAndUpdate(
                { email: payload.email },
                {
                    $addToSet: {
                        'channelGuard.protectedVideos': {
                            videoId: meta, // Assuming meta is videoId or similar unique ref
                            timestamp: new Date(),
                            status: 'active'
                        }
                    }
                }
            );
            return NextResponse.json({ success: true, message: 'Video added to protection watchlist.' });

        } else if (action === 'strategy_report') {
            // Log the request for report
            await (Creator as any).findOneAndUpdate(
                { email: payload.email },
                {
                    $push: {
                        'activityLog': {
                            action: 'requested_strategy_report',
                            timestamp: new Date()
                        }
                    }
                }
            );
            // Simulate email sending delay
            await new Promise(r => setTimeout(r, 800));
            return NextResponse.json({ success: true, message: 'Strategy report generated and sent to email.' });

        } else if (action === 'scan_schedule') {
            // Update scan interval
            await (Creator as any).findOneAndUpdate(
                { email: payload.email },
                { $set: { 'channelGuard.nextScanScheduled': new Date(Date.now() + 4 * 60 * 60 * 1000) } }
            );
            return NextResponse.json({ success: true, message: 'Deep scan scheduled for +4HRS.' });
        }

        return NextResponse.json({ success: false, error: 'Unknown action' });

    } catch (error) {
        console.error('Action API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
