
'use server';

import type { User, UserAnalytics, Violation, DashboardData } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { subDays, format } from 'date-fns';
import { getUserById, getUserByEmail } from '@/lib/users-store';
import { revalidatePath } from 'next/cache';
import { getViolationsForUser } from '@/lib/violations-store';
import { getReportsForUser } from '@/lib/reports-store';
import { getScansForUser } from '@/lib/web-scans-store';
import { getChannelStats, getMostViewedVideo } from '@/lib/services/youtube-service';
// @ts-ignore
import Platform from '@/models/Platform';
import dbConnect from '@/lib/mongodb';

/**
 * Fetches dashboard data for a given user ID.
 * @returns An object containing analytics and activity data, or null if an error occurs.
 */
export async function getDashboardData(userEmail?: string): Promise<DashboardData | null> {
    noStore();
    if (!userEmail) return null;

    await dbConnect();

    const dbUser = await getUserByEmail(userEmail);
    if (!dbUser) return null;

    try {
        if (!dbUser) {
            console.log(`User not found.`);
            return null;
        }
        // NEW: Fetch active platform connection directly
        let activePlatform: any = null;
        try {
            activePlatform = await Platform.findOne({
                userId: dbUser.email,
                status: 'connected',
                platform: 'youtube'
            });
            console.log('🔌 Active Platform Connection:', activePlatform ? 'Found' : 'None');
        } catch (err) {
            console.error('Error fetching platform:', err);
        }

        let userAnalytics: UserAnalytics | null = null;
        const channelId = activePlatform?.data?.channelId || dbUser.youtubeChannel?.id || dbUser.youtubeChannelId;
        console.log('Dashboard data - User:', dbUser.email, 'Channel ID:', channelId, 'YouTube Channel:', dbUser.youtubeChannel);

        // Validate channel ID format
        if (channelId && !channelId.startsWith('UC')) {
            console.warn('Invalid channel ID format:', channelId, 'Expected format: UC...');
        }

        let stats: any = null;
        let mostViewed: any = null;
        let violations: Violation[] = [];

        // Fetch all user data in parallel for better performance
        const [violationsResult, reportsResult, scansResult] = await Promise.all([
            getViolationsForUser(dbUser.id),
            getReportsForUser(dbUser.id),
            getScansForUser(dbUser.id)
        ]);

        violations = violationsResult;
        const reports = reportsResult;
        const scans = scansResult;

        // Calculate real usage stats
        const usageStats = {
            youtubeChannels: (activePlatform || dbUser.youtubeChannelId) ? 1 : 0,
            videosMonitored: scans.length,
            violationDetections: violations.length,
            dmcaRequests: reports.length, // Count of all DMCA reports submitted
            platformsConnected: activePlatform ? 1 : (dbUser.platformsConnected?.length || 0)
        };

        console.log('📊 Real usage stats calculated:', usageStats);

        if (channelId) {
            try {
                // Priority 1: Use cached data from Platform to be instant
                if (activePlatform?.data?.subscribers !== undefined) {
                    console.log('⚡ Using cached Platform data for speed');
                    stats = {
                        subscribers: activePlatform.data.subscribers,
                        views: activePlatform.data.views,
                        videoCount: activePlatform.data.videos
                    };

                    // Fetch most viewed separately as it might not be in platform data
                    // Or ideally, update Platform to store it. For now, we fetch it.
                    mostViewed = await getMostViewedVideo(channelId);
                } else {
                    // Priority 2: Fetch fresh from YouTube if no cached data
                    console.log('🔄 Fetching fresh YouTube data...');
                    const [statsResult, mostViewedResult] = await Promise.all([
                        getChannelStats(channelId),
                        getMostViewedVideo(channelId),
                    ]);
                    stats = statsResult;
                    mostViewed = mostViewedResult;
                }

                console.log('✅ YouTube data ready:', { stats, mostViewed });

                if (stats) {
                    userAnalytics = {
                        subscribers: stats.subscribers,
                        views: stats.views,
                        mostViewedVideo: {
                            title: mostViewed?.title || 'No video data',
                            views: mostViewed?.views || 0
                        },
                        dailyData: Array.from({ length: 15 }, (_, i) => {
                            const date = subDays(new Date(), 14 - i);
                            const progress = (i + 1) / 15;
                            const curve = Math.pow(progress, 1.2);
                            const dailyViews = Math.round((stats.views * curve - stats.views * Math.pow((i) / 15, 1.2)));
                            const dailySubscribers = Math.round((stats.subscribers * curve - stats.subscribers * Math.pow((i) / 15, 1.2)));
                            return {
                                date: format(date, 'yyyy-MM-dd'),
                                views: Math.max(0, dailyViews),
                                subscribers: Math.max(0, dailySubscribers),
                            };
                        }),
                    };
                }
            } catch (error: any) {
                console.error("❌ Could not fetch YouTube analytics:", error);

                // Check if it's a quota exceeded error
                if (error.message && error.message.includes('quota')) {
                    console.warn("⚠️ YouTube API quota exceeded. Using fallback data.");
                    // Create fallback analytics data
                    userAnalytics = {
                        subscribers: 0,
                        views: 0,
                        mostViewedVideo: {
                            title: 'Data unavailable (API quota exceeded)',
                            views: 0
                        },
                        dailyData: Array.from({ length: 15 }, (_, i) => {
                            const date = subDays(new Date(), 14 - i);
                            return {
                                date: format(date, 'yyyy-MM-dd'),
                                views: 0,
                                subscribers: 0,
                            };
                        }),
                    };
                } else {
                    console.warn("This might be due to an invalid API key or channel ID.");
                    userAnalytics = null;
                }
            }
        } else {
            console.log('ℹ️ No YouTube channel ID found for user');
        }

        const activity = violations.slice(0, 5).map((violation: Violation) => {
            let status: string;
            let variant: 'destructive' | 'default' | 'secondary' | 'outline';
            switch (violation.status) {
                case 'pending_review': status = 'Action Required'; variant = 'destructive'; break;
                case 'action_taken': status = 'Reported'; variant = 'default'; break;
                case 'dismissed': status = 'Ignored'; variant = 'secondary'; break;
                default: status = 'Unknown'; variant = 'outline';
            }
            return {
                type: "Infringement Detected",
                details: `On ${violation.platform}: ${violation.matchedURL}`,
                status,
                date: new Date(violation.detectedAt).toISOString(),
                variant
            };
        });

        return {
            analytics: userAnalytics,
            activity: activity,
            user: dbUser,
            usageStats: usageStats, // Include real usage stats
        };
    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        if (dbUser) {
            return {
                analytics: null, activity: [], user: dbUser, usageStats: {
                    youtubeChannels: dbUser.youtubeChannelId ? 1 : 0,
                    videosMonitored: 0,
                    violationDetections: 0,
                    dmcaRequests: 0,
                    platformsConnected: dbUser.platformsConnected?.length || 0
                }
            };
        }
        return null;
    }
}
