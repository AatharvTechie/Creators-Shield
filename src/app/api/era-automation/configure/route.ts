import { NextRequest, NextResponse } from 'next/server';
import { eraAutomationService } from '@/services/eraAutomationService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, automationType, enabled, settings } = body;

    // Validate required fields
    if (!userId || !automationType || enabled === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, automationType, enabled' },
        { status: 400 }
      );
    }

    // Validate automation type
    const validTypes = [
      'analytics_alert',
      'violation_check',
      'report_generation',
      'trend_detection',
      'integration_monitoring',
      'competitor_analysis',
      'legal_risk_check'
    ];

    if (!validTypes.includes(automationType)) {
      return NextResponse.json(
        { error: `Invalid automation type. Valid types: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Configure automation
    const success = await eraAutomationService.configureAutomation(userId, {
      type: automationType,
      enabled,
      settings: settings || {}
    });

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to configure automation' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Automation ${automationType} ${enabled ? 'enabled' : 'disabled'} successfully`,
      configuration: {
        userId,
        type: automationType,
        enabled,
        settings: settings || {},
        updatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error configuring automation:', error);
    
    return NextResponse.json(
      { error: 'Internal server error while configuring automation' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    // In real implementation, fetch from database
    // For now, return default configuration
    const defaultConfig = {
      analytics_alert: {
        enabled: true,
        settings: {
          performanceDropThreshold: 20,
          viralSpikeThreshold: 300,
          engagementDropThreshold: 15,
          checkFrequency: '5min'
        }
      },
      violation_check: {
        enabled: true,
        settings: {
          platforms: ['youtube', 'instagram'],
          checkFrequency: '15min',
          autoNotify: true
        }
      },
      report_generation: {
        enabled: true,
        settings: {
          frequency: 'weekly',
          format: 'email',
          includeInsights: true,
          includeRecommendations: true
        }
      },
      trend_detection: {
        enabled: true,
        settings: {
          relevanceThreshold: 85,
          checkFrequency: '30min',
          platforms: ['youtube', 'instagram', 'tiktok']
        }
      },
      integration_monitoring: {
        enabled: true,
        settings: {
          checkFrequency: '10min',
          alertOnDisconnect: true,
          alertOnRateLimit: true
        }
      },
      competitor_analysis: {
        enabled: false,
        settings: {
          competitors: [],
          checkFrequency: 'daily',
          metrics: ['subscribers', 'engagement', 'growth']
        }
      },
      legal_risk_check: {
        enabled: true,
        settings: {
          checkFrequency: '1hour',
          riskTypes: ['copyright', 'trademark', 'community_guidelines'],
          autoEscalate: true
        }
      }
    };

    return NextResponse.json({
      success: true,
      userId,
      automations: defaultConfig,
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error getting automation configuration:', error);
    
    return NextResponse.json(
      { error: 'Failed to retrieve automation configuration' },
      { status: 500 }
    );
  }
}