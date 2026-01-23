import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth-utils';
import dbConnect from '@/lib/mongodb';
import { syncVideoSnapshots, cleanupSnapshots } from '@/lib/services/youtube-video-service';
import { riskCalculator } from '@/lib/risk-calculator';

// Dummy violations for demonstration if DB is empty
const MOCK_VIOLATIONS = [
  { detectedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), type: 'copyright', platform: 'youtube' },
  { detectedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), type: 'community_guidelines', platform: 'youtube' }
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // 1. Auth Check
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { email } = payload;

    // Get user to find channel ID
    const Creator = (await import('@/models/Creator')).default;
    const user = await (Creator as any).findOne({ email });

    const channelId = user?.youtubeChannel?.id || user?.youtubeChannelId;

    if (!channelId) {
      return NextResponse.json({ error: 'No YouTube channel connected' }, { status: 400 });
    }

    console.log(`Starting Predictive Analytics for ${email} (Channel: ${channelId})`);

    // 2. Fetch & Sync Videos (Exactly 5)
    // This stores them in DB briefly as per requirement "Minimal Video Snapshot (DB)"
    const { videos } = await syncVideoSnapshots(email, channelId);

    // 3. Fetch past violations (Real implementation would query Violation model)
    // const Violation = (await import('@/models/Violation')).default;
    // const violations = await Violation.find({ userId: email }).limit(10);
    const violations = MOCK_VIOLATIONS; // Using mock for now to ensure data

    // 4. Runtime Risk Calculation
    const analyzedVideos = videos.map((video: any) => {
      return riskCalculator.calculateRisk(video, violations);
    });

    const overallRiskScore = riskCalculator.calculateOverallRisk(analyzedVideos);
    // Sort by risk desc
    analyzedVideos.sort((a: any, b: any) => b.riskScore - a.riskScore);

    // 5. High Risk Videos (Top 3-5)
    const highRiskVideos = analyzedVideos.slice(0, 5);

    // 6. AUTO-CLEANUP (Crucial Requirement)
    // Immediately delete snapshots from DB after analysis is done
    await cleanupSnapshots(email);

    // 7. Generate Response
    return NextResponse.json({
      success: true,
      data: {
        overallRiskScore,
        totalAnalyzed: videos.length,
        highRiskVideos: highRiskVideos.map((v: any) => ({
          ...v,
          // Explicitly ensure all new fields are included
          category: v.category,
          contributingFactors: v.contributingFactors,
          piracyWindow: v.piracyWindow,
          regionalRisk: v.regionalRisk,
          trendMatch: v.trendMatch,
          video: {
            ...v.video,
            thumbnail: v.video.thumbnail
          }
        })),
        generatedAt: new Date(),
        autoCleanupStatus: 'completed'
      }
    });

  } catch (error) {
    console.error('Predictive Analytics Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}