// src/app/api/predictive-analytics/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import VideoSnapshot from '@/models/VideoSnapshot';
import { fetchRecentVideos, syncVideoSnapshots, cleanupUploadedVideos } from '@/services/youtube-video-service';
import { calculateRiskScore, getRiskLabel, identifyHighRiskVideos, generateRecommendations, calculateConfidence } from '@/services/risk-calculator';

// Plan limits
const PLAN_LIMITS = {
  free: 1,
  monthly: 10,
  yearly: 50
};

export async function GET(req: NextRequest) {
  await dbConnect();
  const email = req.headers.get('x-user-email');
  const planHeader = req.headers.get('x-user-plan');
  const plan = (planHeader === 'free' || planHeader === 'monthly' || planHeader === 'yearly') ? planHeader : 'free';
  const channelId = req.headers.get('x-channel-id');
  if (!email || !channelId) {
    return NextResponse.json({ error: 'Missing user email or channel ID' }, { status: 400 });
  }

  // Fetch and sync recent videos
  await syncVideoSnapshots(email, channelId);
  const videos = await VideoSnapshot.find({ creatorEmail: email }).sort({ uploadDate: -1 }).limit(PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS] || 1);

  // Fetch violations (stub: replace with real fetch)
  const violations: Record<string, any[]> = {}; // { [videoId]: [violation, ...] }

  // Calculate risk for 5 videos (regardless of plan)
  const analyticsVideos = videos.slice(0, 5);
  const riskResults = analyticsVideos.map((video: any) => {
    const vViolations = violations[video.videoId] || [];
    const riskScore = calculateRiskScore(video, vViolations);
    return {
      ...video.toObject(),
      riskScore,
      riskLabel: getRiskLabel(riskScore),
      recommendations: generateRecommendations(video, riskScore),
      confidence: calculateConfidence(vViolations)
    };
  });

  // Sort and return top 3-5 risky videos
  const highRiskVideos = identifyHighRiskVideos(analyticsVideos, violations);

  // Cleanup uploaded videos (auto-delete after upload)
  await cleanupUploadedVideos(email);

  return NextResponse.json({
    riskResults,
    highRiskVideos,
    lastUpdated: new Date().toISOString()
  });
}
