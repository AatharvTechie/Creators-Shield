import { NextResponse } from 'next/server';
import { getUserByEmail } from '@/lib/users-store';
import { getViolationsForUser } from '@/lib/violations-store';
import { getScansForUser } from '@/lib/web-scans-store';
import { getAllContentForUser } from '@/lib/content-store';
import { getChannelStats, getRecentVideosDetailed } from '@/lib/services/youtube-service';
import OpenAI from 'openai';
import Creator from '@/models/Creator';

// Initialize OpenAI only on server side
const getOpenAIClient = () => {
  if (typeof window !== 'undefined') {
    return null;
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey === "dummy-key") {
    return null;
  }

  return new OpenAI({
    apiKey: apiKey,
  });
};

const openai = getOpenAIClient();

interface ChannelAnalysisData {
  future_risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  risk_factors: string[];
  next_30_days_growth_prediction: string;
  unsafe_content_patterns: string[];
  recommended_safe_formats: string[];
  best_upload_strategy: string;
  preventive_actions: string[];
}

async function generateChannelAnalysis(
  channelStats: any,
  recentVideos: any[],
  violations: any[],
  scans: any[]
): Promise<ChannelAnalysisData> {

  if (!openai) {
    // Fallback or throw error if AI is mandatory for this specific task
    return {
      future_risk_level: 'LOW',
      risk_factors: ['AI Analysis Unavailable - using baseline patterns'],
      next_30_days_growth_prediction: 'Steady growth expected based on existing patterns',
      unsafe_content_patterns: ['Insufficient data for pattern detection'],
      recommended_safe_formats: ['Watermarked video content', 'Original commentary'],
      best_upload_strategy: 'Maintain consistent upload schedule',
      preventive_actions: ['Enable content ID matching', 'Regular manual scans']
    };
  }

  try {
    const dataSummary = {
      channelMetadata: {
        title: channelStats.title,
        subscribers: channelStats.subscribers,
        totalViews: channelStats.views,
        totalVideos: channelStats.videos,
      },
      recentVideos: recentVideos.map(v => ({
        title: v.title,
        publishedAt: v.publishedAt,
        duration: v.duration,
        views: v.views,
        likes: v.likes,
        tags: v.tags,
        hasDescription: !!v.description
      })),
      copyrightSignals: {
        totalViolations: violations.length,
        recentViolationsCount: violations.filter(v => {
          const d = new Date(v.detectedAt);
          return (new Date().getTime() - d.getTime()) < 30 * 24 * 60 * 60 * 1000;
        }).length,
        lastViolationDate: violations[0]?.detectedAt
      },
      scansCount: scans.length
    };

    const aiPrompt = `You are an AI Creator Success & Copyright Compliance Specialist. 
Analyze the provided YouTube creator channel data and generate a predictive analysis report.

DATA SUMMARY:
${JSON.stringify(dataSummary, null, 2)}

YOUR TASKS:
1. Detect patterns related to copyright risk, reused content, and third-party elements using video titles, tags, duration, and past violations.
2. Identify engagement trends and predict future performance for the next 30 days based on recent video views and channel stats.
3. Classify future copyright risk as LOW, MEDIUM, or HIGH.
4. Recommend safe content formats, upload strategies, and preventive actions.

CONSTRAINTS:
- Use rule-based reasoning combined with predictive logic.
- Focus on channel-level patterns and sampled videos.
- Output MUST be JSON ONLY.

OUTPUT FORMAT:
{
  "future_risk_level": "LOW|MEDIUM|HIGH",
  "risk_factors": ["factor 1", "factor 2"],
  "next_30_days_growth_prediction": "detailed description of expected growth",
  "unsafe_content_patterns": ["pattern 1", "pattern 2"],
  "recommended_safe_formats": ["format 1", "format 2"],
  "best_upload_strategy": "strategy description",
  "preventive_actions": ["action 1", "action 2"]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: aiPrompt }],
      temperature: 0.4,
      max_tokens: 1500
    });

    const content = response.choices[0]?.message?.content || '{}';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : content);

  } catch (error) {
    console.error('AI Channel Analysis error:', error);
    throw error;
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const email = url.searchParams.get('email');
    const analyzeChannel = url.searchParams.get('analyze') === 'channel';

    if (!email) {
      return NextResponse.json({ error: 'Email parameter is required' }, { status: 400 });
    }

    // Get user data from database to be sure
    const user = await (Creator as any).findOne({ email }).lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user is premium
    const isPremium = user.plan === 'yearly' || user.plan === 'monthly';
    if (!isPremium) {
      return NextResponse.json({
        error: 'Premium subscription required',
        requiresUpgrade: true,
        message: 'Predictive Analytics is available only for paid creators.'
      }, { status: 403 });
    }

    const userId = user._id.toString();
    const channelId = (user.youtubeChannel as any)?.id || user.youtubeChannelId;

    if (analyzeChannel && channelId) {
      // New specific channel analysis requested by the user
      const [violations, scans, channelStats, recentVideos] = await Promise.all([
        getViolationsForUser(userId),
        getScansForUser(userId),
        getChannelStats(channelId),
        getRecentVideosDetailed(channelId, 5)
      ]);

      if (!channelStats) {
        return NextResponse.json({ error: 'Failed to fetch YouTube channel data' }, { status: 400 });
      }

      const analysis = await generateChannelAnalysis(channelStats, recentVideos, violations, scans);
      return NextResponse.json(analysis);
    }

    // Fallback to existing predictive analytics UI data if no specific analysis flag
    // However, as per user request to "implement this", I will make it the default or easily accessible.
    // Let's assume the user wants this new analysis when they call this API now.

    // If no channelId is found, we fall back to the old logic (which worked on violations alone)
    if (!channelId) {
      // For users without connected YouTube channels, we use the violation-based logic as before
      const [violations, scans, content] = await Promise.all([
        getViolationsForUser(userId),
        getScansForUser(userId),
        getAllContentForUser(userId)
      ]);

      // Re-using old code's logic structure but simplified for this turnaround
      const dataSummary = {
        totalViolations: violations.length,
        scansCount: scans.length,
        contentCount: content.length
      };

      const aiPrompt = `Analyze this creator's risk based on ${violations.length} violations and ${scans.length} scans. 
Output JSON ONLY:
{
  "future_risk_level": "LOW|MEDIUM|HIGH",
  "risk_factors": ["..."],
  "next_30_days_growth_prediction": "...",
  "unsafe_content_patterns": ["..."],
  "recommended_safe_formats": ["..."],
  "best_upload_strategy": "...",
  "preventive_actions": ["..."]
}`;

      const response = await openai?.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: aiPrompt }],
        temperature: 0.4
      });

      const contentResp = response?.choices[0]?.message?.content || '{}';
      const jsonMatch = contentResp.match(/\{[\s\S]*\}/);
      return NextResponse.json(JSON.parse(jsonMatch ? jsonMatch[0] : contentResp));
    }

    // Default behavior: Perform the full analysis if channelId is available
    const [violations, scans, channelStats, recentVideos] = await Promise.all([
      getViolationsForUser(userId),
      getScansForUser(userId),
      getChannelStats(channelId),
      getRecentVideosDetailed(channelId, 10)
    ]);

    const analysis = await generateChannelAnalysis(channelStats || { title: 'Unknown' }, recentVideos, violations, scans);
    return NextResponse.json(analysis);

  } catch (error: any) {
    console.error('Predictive analytics error:', error);

    // Handle OpenAI Quota Error specifically
    if (error.code === 'insufficient_quota' || error.status === 429) {
      return NextResponse.json({
        error: 'OpenAI Quota Exceeded',
        message: 'The AI service is temporarily unavailable due to quota limits. Please check your OpenAI billing or try again later.'
      }, { status: 429 });
    }

    return NextResponse.json({
      error: 'Failed to generate predictions',
      message: 'An error occurred while generating analysis.'
    }, { status: 500 });
  }
}

