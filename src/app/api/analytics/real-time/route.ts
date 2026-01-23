import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const platform = searchParams.get('platform') || 'all';
    const timeframe = searchParams.get('timeframe') || '24h';

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    // Simulate real-time analytics data
    const generateRealTimeData = () => {
      const baseViews = Math.floor(Math.random() * 50000) + 10000;
      const baseEngagement = Math.random() * 10 + 2;
      const baseRevenue = Math.floor(Math.random() * 2000) + 500;
      const baseSubscribers = Math.floor(Math.random() * 20000) + 5000;

      return {
        views: {
          current: baseViews,
          change: Math.floor((Math.random() - 0.5) * 20), // -10% to +10%
          trend: Math.random() > 0.5 ? 'up' : 'down'
        },
        engagement: {
          rate: parseFloat(baseEngagement.toFixed(2)),
          change: parseFloat(((Math.random() - 0.5) * 2).toFixed(2)), // -1% to +1%
          trend: Math.random() > 0.5 ? 'up' : 'down'
        },
        revenue: {
          current: baseRevenue,
          change: Math.floor((Math.random() - 0.5) * 30), // -15% to +15%
          trend: Math.random() > 0.5 ? 'up' : 'down'
        },
        subscribers: {
          current: baseSubscribers,
          change: Math.floor((Math.random() - 0.5) * 10), // -5% to +5%
          trend: Math.random() > 0.5 ? 'up' : 'down'
        },
        liveMetrics: {
          activeViewers: Math.floor(Math.random() * 1000) + 100,
          commentsPerMinute: Math.floor(Math.random() * 50) + 5,
          sharesPerHour: Math.floor(Math.random() * 200) + 20,
          clickThroughRate: parseFloat((Math.random() * 5 + 2).toFixed(2))
        }
      };
    };

    const realTimeData = generateRealTimeData();

    // Platform-specific data
    const platformData = platform === 'all' ? {
      youtube: {
        ...realTimeData,
        platform: 'youtube',
        specificMetrics: {
          watchTime: Math.floor(Math.random() * 100000) + 20000,
          averageViewDuration: Math.floor(Math.random() * 300) + 120,
          impressions: Math.floor(Math.random() * 200000) + 50000
        }
      },
      instagram: {
        ...generateRealTimeData(),
        platform: 'instagram',
        specificMetrics: {
          reach: Math.floor(Math.random() * 80000) + 15000,
          impressions: Math.floor(Math.random() * 150000) + 30000,
          saves: Math.floor(Math.random() * 5000) + 500
        }
      }
    } : {
      [platform]: {
        ...realTimeData,
        platform,
        specificMetrics: platform === 'youtube' ? {
          watchTime: Math.floor(Math.random() * 100000) + 20000,
          averageViewDuration: Math.floor(Math.random() * 300) + 120,
          impressions: Math.floor(Math.random() * 200000) + 50000
        } : {
          reach: Math.floor(Math.random() * 80000) + 15000,
          impressions: Math.floor(Math.random() * 150000) + 30000,
          saves: Math.floor(Math.random() * 5000) + 500
        }
      }
    };

    // Generate hourly data for the timeframe
    const generateHourlyData = (hours: number) => {
      const data = [];
      for (let i = hours; i >= 0; i--) {
        const timestamp = new Date(Date.now() - i * 60 * 60 * 1000);
        data.push({
          timestamp: timestamp.toISOString(),
          views: Math.floor(Math.random() * 5000) + 1000,
          engagement: parseFloat((Math.random() * 2 + 4).toFixed(2)),
          revenue: Math.floor(Math.random() * 200) + 50
        });
      }
      return data;
    };

    const timeframeHours = timeframe === '24h' ? 24 : timeframe === '7d' ? 168 : 24;
    const hourlyData = generateHourlyData(timeframeHours);

    // Performance insights
    const insights = [
      {
        type: 'performance',
        severity: realTimeData.views.change > 0 ? 'positive' : 'negative',
        message: `Views are ${realTimeData.views.change > 0 ? 'up' : 'down'} ${Math.abs(realTimeData.views.change)}% compared to yesterday`,
        recommendation: realTimeData.views.change > 0 
          ? 'Great momentum! Consider posting similar content.'
          : 'Try posting at peak engagement times or experiment with different content types.'
      },
      {
        type: 'engagement',
        severity: realTimeData.engagement.change > 0 ? 'positive' : 'neutral',
        message: `Engagement rate is ${realTimeData.engagement.rate}%`,
        recommendation: realTimeData.engagement.rate > 6 
          ? 'Excellent engagement! Your audience is highly active.'
          : 'Consider adding more interactive elements to boost engagement.'
      }
    ];

    return NextResponse.json({
      success: true,
      userId,
      platform,
      timeframe,
      data: platformData,
      hourlyData,
      insights,
      lastUpdated: new Date().toISOString(),
      nextUpdate: new Date(Date.now() + 5 * 60 * 1000).toISOString() // Next update in 5 minutes
    });

  } catch (error) {
    console.error('Error getting real-time analytics:', error);
    
    return NextResponse.json(
      { error: 'Failed to retrieve real-time analytics' },
      { status: 500 }
    );
  }
}