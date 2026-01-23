import { google } from 'googleapis';
import VideoSnapshot from '@/models/VideoSnapshot';
import { getChannelStats } from './youtube-service';

const getYouTubeClient = () => {
    if (!process.env.YOUTUBE_API_KEY) {
        throw new Error("YouTube API key is not configured.");
    }
    return google.youtube({
        version: 'v3',
        auth: process.env.YOUTUBE_API_KEY
    });
};

function parseDuration(duration: string): number {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return 0;

    const hours = (parseInt(match[1] || '0') || 0);
    const minutes = (parseInt(match[2] || '0') || 0);
    const seconds = (parseInt(match[3] || '0') || 0);

    return hours * 3600 + minutes * 60 + seconds;
}

export async function fetchRecentVideosForPrediction(channelId: string, limit: number = 5) {
    const youtube = getYouTubeClient();

    try {
        console.log(`Fetching ${limit} recent videos for channel: ${channelId}`);

        // 1. Get recent uploads
        const searchResponse = await youtube.search.list({
            part: ['snippet'],
            channelId: channelId,
            order: 'date',
            type: ['video'],
            maxResults: limit
        });

        const items = searchResponse.data.items || [];
        if (items.length === 0) return [];

        const videoIds = items.map((item: any) => item.id?.videoId).filter(Boolean) as string[];

        // 2. Get details (duration, etc)
        const detailsResponse = await youtube.videos.list({
            part: ['snippet', 'contentDetails', 'statistics'],
            id: videoIds,
            fields: 'items(id,snippet(title,publishedAt,thumbnails),contentDetails(duration),statistics(viewCount))'
        });

        const videos = (detailsResponse.data.items || []).map((video: any) => {
            const durationSec = parseDuration(video.contentDetails?.duration || 'PT0S');
            const isShort = durationSec <= 60 && durationSec > 0; // Basic Shorts detection logic

            return {
                videoId: video.id,
                title: video.snippet?.title,
                uploadDate: new Date(video.snippet?.publishedAt),
                duration: video.contentDetails?.duration,
                isShort,
                thumbnail: video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.medium?.url,
                views: video.statistics?.viewCount
            };
        });

        return videos;
    } catch (error) {
        console.error('Error fetching videos for prediction:', error);
        return [];
    }
}

export async function syncVideoSnapshots(creatorEmail: string, channelId: string) {
    try {
        // Always fetch EXACTLY 5 videos for predictive analytics
        const videos = await fetchRecentVideosForPrediction(channelId, 5);

        const snapshots = [];

        for (const video of videos) {
            // Upsert snapshot
            const snapshot = await (VideoSnapshot as any).findOneAndUpdate(
                { videoId: video.videoId },
                {
                    videoId: video.videoId,
                    channelId,
                    creatorEmail,
                    title: video.title,
                    uploadDate: video.uploadDate,
                    duration: video.duration,
                    isShort: video.isShort,
                    lastSyncedAt: new Date()
                },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            snapshots.push(snapshot);
        }

        return { videos, snapshots };
    } catch (error) {
        console.error('Error syncing video snapshots:', error);
        throw error;
    }
}

export async function cleanupSnapshots(creatorEmail: string) {
    try {
        console.log(`Cleaning up video snapshots for user: ${creatorEmail}`);
        const result = await VideoSnapshot.deleteMany({ creatorEmail });
        console.log(`Deleted ${result.deletedCount} snapshots.`);
        return result.deletedCount;
    } catch (error) {
        console.error('Error cleaning up snapshots:', error);
        return 0;
    }
}
