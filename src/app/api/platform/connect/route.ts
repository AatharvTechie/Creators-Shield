import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Platform from '@/models/Platform';
import { verifyToken } from '@/lib/auth-utils';
import { getChannelStats } from '@/lib/services/youtube-service';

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

    const { platform, accountId } = await req.json();

    if (!platform || !accountId) {
      return NextResponse.json({
        error: 'Platform and account ID are required'
      }, { status: 400 });
    }

    // Check if user already has an active platform
    const existingActive = await Platform.findOne({
      userId: payload.email,
      status: 'connected'
    });

    if (existingActive && existingActive.platform !== platform) {
      return NextResponse.json({
        error: 'You already have an active platform. Please disable it first.'
      }, { status: 400 });
    }

    let platformData;

    // Fetch platform-specific data
    if (platform === 'youtube') {
      const youtubeData = await getChannelStats(accountId);

      if (!youtubeData) {
        return NextResponse.json({
          error: 'Could not retrieve YouTube channel statistics. Please verify the Channel ID.'
        }, { status: 400 });
      }

      platformData = {
        channelId: youtubeData.id,
        title: youtubeData.title,
        avatar: youtubeData.avatar,
        subscribers: youtubeData.subscribers,
        views: youtubeData.views,
        videos: youtubeData.videos
      };
    } else {
      return NextResponse.json({
        error: 'Unsupported platform. Only YouTube is currently supported.'
      }, { status: 400 });
    }

    // Check if this specific channel is already connected
    const existingChannel = await Platform.findOne({
      userId: payload.email,
      platform: 'youtube',
      'data.channelId': platformData.channelId
    });

    if (existingChannel) {
      // If channel already exists, just set it as active and disable others
      await Platform.updateMany(
        { userId: payload.email, platform: 'youtube' },
        { status: 'disabled' }
      );

      await Platform.findByIdAndUpdate(existingChannel._id, {
        status: 'connected',
        data: platformData,
        connectedAt: new Date()
      });

      // Update User profile with switched channel details
      if (platform === 'youtube' && platformData) {
        try {
          const Creator = (await import('@/models/Creator')).default;
          await Creator.findOneAndUpdate(
            { email: payload.email },
            {
              $set: {
                avatar: platformData.avatar,
                'youtubeChannel.id': platformData.channelId,
                'youtubeChannel.title': platformData.title,
                'youtubeChannel.thumbnail': platformData.avatar,
                'youtubeChannel.subscriberCount': platformData.subscribers,
                'youtubeChannel.videoCount': platformData.videos,
                'youtubeChannel.viewCount': platformData.views
              }
            }
          );
        } catch (err) {
          console.error('Error updating user profile with switched channel:', err);
        }
      }

      return NextResponse.json({
        success: true,
        message: `${platform} channel switched successfully`,
        data: platformData
      });
    }

    // Disable all other YouTube channels for this user (only one active at a time)
    await Platform.updateMany(
      { userId: payload.email, platform: 'youtube' },
      { status: 'disabled' }
    );

    // Create new platform connection
    await Platform.create({
      userId: payload.email,
      platform,
      status: 'connected',
      data: platformData,
      connectedAt: new Date()
    });

    // Update User profile with YouTube channel details
    if (platform === 'youtube' && platformData) {
      try {
        const Creator = (await import('@/models/Creator')).default;
        await Creator.findOneAndUpdate(
          { email: payload.email },
          {
            $set: {
              avatar: platformData.avatar,
              'youtubeChannel.id': platformData.channelId,
              'youtubeChannel.title': platformData.title,
              'youtubeChannel.thumbnail': platformData.avatar,
              'youtubeChannel.subscriberCount': platformData.subscribers,
              'youtubeChannel.videoCount': platformData.videos,
              'youtubeChannel.viewCount': platformData.views
            }
          }
        );
      } catch (err) {
        console.error('Error updating user profile with channel data:', err);
      }
    }

    return NextResponse.json({
      success: true,
      message: `${platform} connected successfully`,
      data: platformData
    });

  } catch (error) {
    console.error('Error connecting platform:', error);
    return NextResponse.json({
      error: 'Failed to connect platform'
    }, { status: 500 });
  }
} 