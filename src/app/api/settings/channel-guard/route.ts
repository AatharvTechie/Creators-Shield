import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Creator from '@/models/Creator';
import { getChannelStats } from '@/lib/services/youtube-service';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, channelGuard, action } = body;

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        await connectToDatabase();

        const creator = await Creator.findOne({ email });
        if (!creator) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        if (action === 'update_settings') {
            creator.channelGuard = {
                ...creator.channelGuard,
                ...channelGuard
            };
            await creator.save();
            return NextResponse.json({ message: 'Settings updated successfully', channelGuard: creator.channelGuard });
        }

        if (action === 'sync_channel') {
            if (!creator.youtubeChannel?.id) {
                return NextResponse.json({ error: 'No YouTube channel connected' }, { status: 400 });
            }

            const stats = await getChannelStats(creator.youtubeChannel.id);
            if (stats) {
                creator.youtubeChannel = {
                    ...creator.youtubeChannel,
                    title: stats.title,
                    thumbnail: stats.avatar || creator.youtubeChannel.thumbnail
                };
                await creator.save();
                return NextResponse.json({ message: 'Channel synced successfully', youtubeChannel: creator.youtubeChannel });
            } else {
                return NextResponse.json({ error: 'Failed to fetch channel stats from YouTube' }, { status: 500 });
            }
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error: any) {
        console.error('Error in channel-guard API:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const email = searchParams.get('email');

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        await connectToDatabase();

        const creator = await Creator.findOne({ email }).lean();
        if (!creator) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            channelGuard: creator.channelGuard || {
                antiSpam: false,
                copyrightAlerts: true,
                realTimeProtection: false,
                whitelist: [],
                syncInterval: 'daily'
            }
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
