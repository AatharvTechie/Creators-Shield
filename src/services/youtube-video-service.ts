// youtube-video-service.ts
// Service to fetch and sync YouTube videos for predictive analytics

import { getRecentVideosDetailed } from '@/lib/services/youtube-service';
import VideoSnapshot from '@/models/VideoSnapshot';

export async function fetchRecentVideos(channelId: string) {
  // Fetch exactly 5 recent videos for predictive analytics
  const videos = await getRecentVideosDetailed(channelId, 5);
  return videos;
}

export function isShortVideo(duration: string): boolean {
  // YouTube Shorts are less than 60 seconds
  // Duration is in ISO 8601 (e.g., 'PT45S', 'PT2M10S')
  const match = duration.match(/PT(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return false;
  const minutes = parseInt(match[1] || '0', 10);
  const seconds = parseInt(match[2] || '0', 10);
  return (minutes * 60 + seconds) < 60;
}

export async function syncVideoSnapshots(creatorEmail: string, channelId: string) {
  const videos = await fetchRecentVideos(channelId);
  const snapshots = [];
  for (const v of videos) {
    const snapshot = await VideoSnapshot.findOneAndUpdate(
      { videoId: v.id },
      {
        videoId: v.id,
        channelId,
        creatorEmail,
        uploadDate: new Date(v.publishedAt), // FIX: use publishedAt
        duration: v.duration,
        isShort: isShortVideo(v.duration),
        lastSyncedAt: new Date()
      },
      { upsert: true, new: true }
    );
    snapshots.push(snapshot);
  }
  return snapshots;
}

export async function cleanupUploadedVideos(creatorEmail: string) {
  // Remove video snapshots for videos that have been uploaded to the channel
  // (Assume a flag or external check for uploaded status, here we just delete all for demo)
  await VideoSnapshot.deleteMany({ creatorEmail });
}
